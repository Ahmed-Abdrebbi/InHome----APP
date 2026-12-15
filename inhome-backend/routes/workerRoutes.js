const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');
const workerController = require('../controllers/workerController');
const verifyToken = require('../middlewares/verifyToken');
const requireRole = require('../middlewares/requireRole');
const AppError = require('../utils/AppError');

const PRIVATE_DIR = path.join(__dirname, '..', 'private_uploads', 'verifications');
fs.mkdirSync(PRIVATE_DIR, { recursive: true });

const verificationUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, PRIVATE_DIR),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
      cb(null, `${req.user.id}_${file.fieldname}_${Date.now()}_${crypto.randomUUID().slice(0, 6)}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new AppError('Format non supporté (JPEG, PNG, WEBP uniquement).', 400));
    }
    cb(null, true);
  },
});

const router = express.Router();

router.use(verifyToken);

router.get('/me', requireRole('WORKER'), workerController.getMe);
router.patch('/me', workerController.updateMe);
router.patch('/me/availability', requireRole('WORKER'), workerController.updateAvailability);
router.get('/me/earnings', requireRole('WORKER'), workerController.getEarnings);
router.get('/me/commissions', requireRole('WORKER'), workerController.getCommissions);
router.get('/me/verification', workerController.getVerification);
router.post(
  '/me/verification',
  verificationUpload.fields([
    { name: 'cinFront', maxCount: 1 },
    { name: 'cinBack', maxCount: 1 },
    { name: 'avatar', maxCount: 1 },
  ]),
  workerController.submitVerification
);

module.exports = router;
