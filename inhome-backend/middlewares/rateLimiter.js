const rateLimit = require('express-rate-limit');

function createLimiter(max, message) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message }
  })
}
const authLimiter = createLimiter( 60 , 'Trop de tentatives de connexion. Réessayez dans quelques minutes.')
const offerLimiter = createLimiter( 40, "Trop d'offres envoyées. Réessayez dans quelques minutes.")
const uploadLimiter = createLimiter( 20, 'Trop de fichiers envoyés. Réessayez dans quelques minutes.')



module.export = { authLimiter, bookingLimiter, offerLimiter, uploadLimiter }