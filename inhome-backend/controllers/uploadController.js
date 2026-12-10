// v1 stub: local file upload
const AppError = require('../utils/AppError');

function uploadFile(req, res) {
  if (!req.file) {
    throw new AppError('Aucun fichier envoyé.', 400, { file: 'Fichier requis' });
  }

  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });
}

module.exports = {
  uploadFile,
};
