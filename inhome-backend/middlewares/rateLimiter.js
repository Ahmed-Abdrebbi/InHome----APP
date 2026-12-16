const rateLimit = require('express-rate-limit');

const createLimiter = (max) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Trop de requêtes, réessayez plus tard.' },
  });

const authLimiter = createLimiter(20);
const bookingLimiter = createLimiter(30);
const offerLimiter = createLimiter(60);
const uploadLimiter = createLimiter(20);
const aiLimiter = createLimiter(30, "Trop de requêtes IA. Réessayez plus tard.")

module.exports = { authLimiter, bookingLimiter, offerLimiter, uploadLimiter, aiLimiter };
