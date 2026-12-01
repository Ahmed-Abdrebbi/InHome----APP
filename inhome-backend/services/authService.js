const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userRepository = require('../repositories/userRepository');
const { normalizeMoroccanPhone } = require('../utils/phone');
const { mapUser } = require('../utils/mappers');
const AppError = require('../utils/AppError');

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

async function register({ fullName, phone, password, role = 'CLIENT', category = null }) {
  const normalizedPhone = normalizeMoroccanPhone(phone);
  if (!normalizedPhone) {
    throw new AppError('Numéro de téléphone marocain invalide.', 400, {
      phone: 'Format attendu: 06XXXXXXXX ou +2126XXXXXXXX',
    });
  }

  const normalizedRole = String(role || 'CLIENT').toUpperCase();
  if (!['CLIENT', 'WORKER', 'BOTH'].includes(normalizedRole)) {
    throw new AppError('Rôle invalide.', 400, {
      role: 'Valeurs acceptées: CLIENT, WORKER, BOTH',
    });
  }

  const existing = await userRepository.findByPhone(normalizedPhone);
  if (existing) {
    throw new AppError('Ce numéro de téléphone est déjà inscrit.', 409, {
      phone: 'Ce numéro existe déjà',
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const isWorker = normalizedRole === 'WORKER' || normalizedRole === 'BOTH';

  const user = await userRepository.create({
    id: `usr_${crypto.randomUUID()}`,
    fullName: fullName.trim(),
    phone: normalizedPhone,
    passwordHash,
    role: normalizedRole,
    category: isWorker ? category || 'plomberie' : null,
    isOnline: isWorker,
  });

  return {
    token: signToken(user),
    user: mapUser(user, { includeWorkerFields: isWorker }),
  };
}

async function login({ phone, password }) {
  const normalizedPhone = normalizeMoroccanPhone(phone);
  if (!normalizedPhone) {
    throw new AppError('Numéro ou mot de passe incorrect.', 401);
  }

  const user = await userRepository.findByPhone(normalizedPhone);
  if (!user) {
    throw new AppError('Numéro ou mot de passe incorrect.', 401);
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw new AppError('Numéro ou mot de passe incorrect.', 401);
  }

  return {
    token: signToken(user),
    user: mapUser(user, { includeWorkerFields: user.role !== 'CLIENT' }),
  };
}

function getMe(user) {
  return mapUser(user, { includeWorkerFields: user.role !== 'CLIENT' });
}

module.exports = {
  register,
  login,
  getMe,
};
