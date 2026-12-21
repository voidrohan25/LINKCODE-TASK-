const express = require('express');
const crypto = require('crypto');
const { readDB, writeDB } = require('../db');

const router = express.Router();

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, originalHash] = stored.split(':');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Please log in to continue.' });
  }

  const db = readDB();
  const userId = db.sessions[token];
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }

  req.user = { id: user.id, name: user.name, email: user.email, studentId: user.studentId };
  req.token = token;
  next();
}

router.post('/register', (req, res) => {
  const { name, email, studentId, password } = req.body || {};
  if (!name || !email || !studentId || !password) {
    return res.status(400).json({ error: 'All fields (name, email, studentId, password) are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = readDB();
  if (db.users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = {
    id: `user-${crypto.randomUUID()}`,
    name: name.trim(),
    email: normalizedEmail,
    studentId: studentId.trim().toUpperCase(),
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  };

  const token = crypto.randomBytes(24).toString('hex');
  db.users.push(newUser);
  db.sessions[token] = newUser.id;
  writeDB(db);

  res.status(201).json({
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, studentId: newUser.studentId }
  });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = readDB();
  const user = db.users.find((u) => u.email === normalizedEmail);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = crypto.randomBytes(24).toString('hex');
  db.sessions[token] = user.id;
  writeDB(db);

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, studentId: user.studentId }
  });
});

router.post('/logout', authMiddleware, (req, res) => {
  const db = readDB();
  delete db.sessions[req.token];
  writeDB(db);
  res.json({ message: 'Logged out successfully.' });
});

router.get('/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

module.exports = { router, authMiddleware };
