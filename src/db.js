const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const DEFAULT_DB = {
  users: [],
  sessions: {},
  items: [
    {
      id: 'item-101',
      type: 'lost',
      title: 'Casio fx-991EX Scientific Calculator',
      category: 'Electronics',
      location: 'Central Library - 2nd Floor',
      date: '2026-12-19',
      description: 'Black Casio calculator with a small scratch on the back cover. Left it near the silent study desks.',
      contactInfo: 'rahul.sharma@college.edu',
      status: 'open',
      userId: 'seed-user-1',
      userName: 'Rahul Sharma',
      claimedBy: null,
      createdAt: '2026-12-19T10:30:00.000Z'
    },
    {
      id: 'item-102',
      type: 'found',
      title: 'College Student ID Card (Ananya Verma)',
      category: 'ID & Cards',
      location: 'Main Cafeteria',
      date: '2026-12-20',
      description: 'Found a B.Tech CSE 2nd year ID card on a table near the coffee counter. Handed over to security desk.',
      contactInfo: 'priya.nair@college.edu',
      status: 'open',
      userId: 'seed-user-2',
      userName: 'Priya Nair',
      claimedBy: null,
      createdAt: '2026-12-20T09:15:00.000Z'
    },
    {
      id: 'item-103',
      type: 'lost',
      title: 'White Wireless Earbuds Case',
      category: 'Electronics',
      location: 'CS Block - Room 304',
      date: '2026-12-20',
      description: 'Lost my charging case after the 11 AM Data Structures lecture. Has a blue silicone sleeve.',
      contactInfo: 'arjun.patel@college.edu',
      status: 'open',
      userId: 'seed-user-3',
      userName: 'Arjun Patel',
      claimedBy: null,
      createdAt: '2026-12-20T14:00:00.000Z'
    },
    {
      id: 'item-104',
      type: 'found',
      title: 'Hydro Flask Blue Water Bottle',
      category: 'Accessories',
      location: 'Sports Complex Basketball Court',
      date: '2026-12-18',
      description: 'Insulated blue bottle with a few coding stickers on it. Picked up after evening practice.',
      contactInfo: 'sneha.reddy@college.edu',
      status: 'claimed',
      userId: 'seed-user-4',
      userName: 'Sneha Reddy',
      claimedBy: 'Karan Mehta',
      createdAt: '2026-12-18T17:45:00.000Z'
    }
  ]
};

function ensureDB() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
  }
}

function readDB() {
  ensureDB();
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDB(data) {
  ensureDB();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

module.exports = { readDB, writeDB };
