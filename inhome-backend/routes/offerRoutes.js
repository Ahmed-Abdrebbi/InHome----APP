const express = require('express');
const offerController = require('../controllers/offerController');
const verifyToken = require('../middlewares/verifyToken');
const requireRole = require('../middlewares/requireRole');

const router = express.Router();

router.post('/:id/accept', verifyToken, requireRole('CLIENT'), offerController.accept);

module.exports = router;
