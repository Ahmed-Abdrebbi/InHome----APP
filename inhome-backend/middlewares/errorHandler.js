const env = require('../config/env');

function errorHandler(err, _req, res, _next) {
  // Handle malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON invalide dans le corps de la requête.' });
  }

  // Handle multer file size / upload errors cleanly
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Fichier trop volumineux (max 5 Mo).' });
  }

  // PostgreSQL unique violation fallback
  if (err.code === '23505') {
    return res.status(409).json({ error: 'Cette ressource existe déjà.' });
  }

  const status = err.status || 500;
  const payload = {
    error: err.message || 'Erreur interne du serveur',
  };

  if (err.fields) {
    payload.fields = err.fields;
  }

  if (status >= 500 && env.NODE_ENV !== 'production') {
    console.error('[error]', err);
  }

  return res.status(status).json(payload);
}

module.exports = errorHandler;
