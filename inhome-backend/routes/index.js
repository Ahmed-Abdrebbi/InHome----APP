const express = require('express');
const db = require('../config/db');
const authRoutes = require('./authRoutes');

const router = express.Router();

router.get('/health', async (_req, res) => {
  try {
    await db.checkHealth();
    res.json({
      status: 'ok',
      db: 'ok',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      db: 'down',
      error: err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

router.use('/auth', authRoutes);

module.exports = router;
