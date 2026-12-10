const express = require('express');
const workerController = require('../controllers/workerController');
const verifyToken = require('../middlewares/verifyToken');
const requireRole = require('../middlewares/requireRole');

const router = express.Router();

router.use(verifyToken);

router.get('/me', requireRole('WORKER'), workerController.getMe);
// Allow CLIENT upgrading to BOTH via onboarding, as well as WORKER/BOTH
router.patch('/me', workerController.updateMe);
router.patch('/me/availability', requireRole('WORKER'), workerController.updateAvailability);
router.get('/me/earnings', requireRole('WORKER'), workerController.getEarnings);

module.exports = router;
