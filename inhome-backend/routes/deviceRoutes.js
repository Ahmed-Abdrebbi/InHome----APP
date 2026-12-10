const express = require('express');
const deviceController = require('../controllers/deviceController');
const verifyToken = require('../middlewares/verifyToken');
const validateRequest = require('../middlewares/validateRequest');

const router = express.Router();

function validateDevice(req) {
  const fields = {};
  if (!req.body?.token || typeof req.body.token !== 'string' || !req.body.token.trim()) {
    fields.token = 'Push token requis.';
  }
  return Object.keys(fields).length > 0 ? fields : null;
}

router.post('/', verifyToken, validateRequest(validateDevice), deviceController.register);

module.exports = router;
