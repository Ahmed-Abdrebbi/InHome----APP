const express = require('express');
const env = require('../config/env');
const workerService = require('../services/workerService');
const AppError = require('../utils/AppError');

const router = express.Router();

function requireAdminKey(req, _res, next) {
  if (!env.ADMIN_API_KEY) {
    throw new AppError('ADMIN_API_KEY non configuré sur le serveur.', 503);
  }
  const key = req.headers['x-admin-key'];
  if (!key || key !== env.ADMIN_API_KEY) {
    throw new AppError('Accès admin refusé.', 403);
  }
  next();
}

router.patch('/workers/:id/verification', requireAdminKey, async (req, res) => {
  const result = await workerService.adminUpdateVerification(req.params.id, req.body || {});
  res.json(result);
});

module.exports = router;
