const express = require('express');
const db = require('../config/db');
const authRoutes = require('./authRoutes');
const providerRoutes = require('./providerRoutes');
const bookingRoutes = require('./bookingRoutes');
const offerRoutes = require('./offerRoutes');
const ratingRoutes = require('./ratingRoutes');
const workerRoutes = require('./workerRoutes');
const aiRoutes = require('./aiRoutes');
const uploadRoutes = require('./uploadRoutes');
const deviceRoutes = require('./deviceRoutes');
const adminRoutes = require('./adminRoutes');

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
router.use('/providers', providerRoutes);
router.use('/bookings', bookingRoutes);
router.use('/offers', offerRoutes);
router.use('/ratings', ratingRoutes);
router.use('/workers', workerRoutes);
router.use('/ai', aiRoutes);
router.use('/uploads', uploadRoutes);
router.use('/devices', deviceRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
