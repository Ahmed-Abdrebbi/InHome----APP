function notFound(req, res) {
  res.status(404).json({
    error: `Route non trouvée: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = notFound;
