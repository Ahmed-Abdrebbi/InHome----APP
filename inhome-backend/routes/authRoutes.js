const express = require('express');
const authController = require('../controllers/authController');
const verifyToken = require('../middlewares/verifyToken');
const validateRequest = require('../middlewares/validateRequest');
const { authLimiter } = require('../middlewares/rateLimiter');
const { normalizeMoroccanPhone } = require('../utils/phone');

const router = express.Router();

function validateRegister(req) {
  const fields = {};
  const { fullName, phone, password } = req.body || {};

  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    fields.fullName = 'Le nom complet doit contenir au moins 2 caractères.';
  }
  if (!normalizeMoroccanPhone(phone)) {
    fields.phone = 'Numéro marocain invalide (ex: 0612345678 ou +212612345678).';
  }
  if (!password || typeof password !== 'string' || password.length < 8) {
    fields.password = 'Le mot de passe doit contenir au moins 8 caractères.';
  }

  return Object.keys(fields).length > 0 ? fields : null;
}

function validateLogin(req) {
  const fields = {};
  const { phone, password } = req.body || {};

  if (!phone || typeof phone !== 'string') {
    fields.phone = 'Numéro de téléphone requis.';
  }
  if (!password || typeof password !== 'string') {
    fields.password = 'Mot de passe requis.';
  }

  return Object.keys(fields).length > 0 ? fields : null;
}

router.post('/register', authLimiter, validateRequest(validateRegister), authController.register);
router.post('/login', authLimiter, validateRequest(validateLogin), authController.login);
router.get('/me', verifyToken, authController.me);

module.exports = router;
