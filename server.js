const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Mount API routes if they exist (allows incremental PR merges)
const authRoutesPath = path.join(__dirname, 'src', 'routes', 'auth.js');
if (fs.existsSync(authRoutesPath)) {
  const { router: authRouter } = require('./src/routes/auth');
  app.use('/api/auth', authRouter);
}

const itemsRoutesPath = path.join(__dirname, 'src', 'routes', 'items.js');
if (fs.existsSync(itemsRoutesPath)) {
  const itemsRouter = require('./src/routes/items');
  app.use('/api/items', itemsRouter);
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'FindIt College Lost & Found' });
});

app.listen(PORT, () => {
  console.log(`FindIt server running at http://localhost:${PORT}`);
});
