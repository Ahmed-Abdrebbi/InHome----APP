// v1 stub: multipart upload to local uploads/
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');
const verifyToken = require('../middlewares/verifyToken');
const uploadController = require('../controllers/uploadController');
const AppError = require('../utils/AppError');
const { uploadLimiter } = require('../middlewares/rateLimiter');

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `${Date.now()}_${crypto.randomUUID().slice(0, 8)}${ext}`);
  },
});

const upload = multer({
  storage,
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

router.post('/', uploadLimiter, verifyToken, upload.single('file'), uploadController.uploadFile);

module.exports = router;
