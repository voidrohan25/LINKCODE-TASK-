const express = require('express');
const crypto = require('crypto');
const { readDB, writeDB } = require('../db');
const { authMiddleware } = require('./auth');

const router = express.Router();

router.get('/stats', (req, res) => {
  const db = readDB();
  const lostCount = db.items.filter((i) => i.type === 'lost' && i.status === 'open').length;
  const foundCount = db.items.filter((i) => i.type === 'found' && i.status === 'open').length;
  const claimedCount = db.items.filter((i) => i.status === 'claimed').length;
  res.json({ lostCount, foundCount, claimedCount, total: db.items.length });
});

router.get('/', (req, res) => {
  const { type, category, status, search, userId } = req.query;
  const db = readDB();
  let items = [...db.items];

  if (type && type !== 'all') {
    items = items.filter((i) => i.type === type);
  }
  if (category && category !== 'all') {
    items = items.filter((i) => i.category === category);
  }
  if (status && status !== 'all') {
    items = items.filter((i) => i.status === status);
  }
  if (userId) {
    items = items.filter((i) => i.userId === userId);
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }

  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ items });
});

router.post('/', authMiddleware, (req, res) => {
  const { type, title, category, location, date, description, contactInfo } = req.body || {};
  if (!type || !title || !category || !location || !date || !description) {
    return res.status(400).json({ error: 'Please fill in all required item details.' });
  }
  if (!['lost', 'found'].includes(type)) {
    return res.status(400).json({ error: 'Item type must be lost or found.' });
  }

  const db = readDB();
  const newItem = {
    id: `item-${crypto.randomUUID().slice(0, 8)}`,
    type,
    title: title.trim(),
    category: category.trim(),
    location: location.trim(),
    date,
    description: description.trim(),
    contactInfo: (contactInfo || req.user.email).trim(),
    status: 'open',
    userId: req.user.id,
    userName: req.user.name,
    claimedBy: null,
    createdAt: new Date().toISOString()
  };

  db.items.unshift(newItem);
  writeDB(db);
  res.status(201).json({ item: newItem });
});

router.patch('/:id/claim', authMiddleware, (req, res) => {
  const db = readDB();
  const item = db.items.find((i) => i.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found.' });
  }
  if (item.status === 'claimed') {
    return res.status(400).json({ error: 'This item is already marked as claimed.' });
  }

  item.status = 'claimed';
  item.claimedBy = req.user.name;
  item.claimedAt = new Date().toISOString();
  writeDB(db);
  res.json({ item });
});

router.delete('/:id', authMiddleware, (req, res) => {
  const db = readDB();
  const index = db.items.findIndex((i) => i.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found.' });
  }
  if (db.items[index].userId !== req.user.id) {
    return res.status(403).json({ error: 'You can only delete your own posts.' });
  }

  db.items.splice(index, 1);
  writeDB(db);
  res.json({ message: 'Item deleted successfully.' });
});

module.exports = router;
// eddited and changing code 