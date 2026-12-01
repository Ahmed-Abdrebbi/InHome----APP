const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');

async function verifyToken(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError('Authentification requise (token manquant).', 401);
  }

  const token = header.slice(7).trim();
  if (!token) {
    throw new AppError('Token manquant.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new AppError('Token invalide ou expiré.', 401);
  }

  const user = await userRepository.findById(decoded.sub);
  if (!user) {
    throw new AppError('Utilisateur introuvable.', 401);
  }

  req.user = user;
  next();
}

module.exports = verifyToken;
