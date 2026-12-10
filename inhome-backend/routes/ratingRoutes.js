const express = require('express');
const ratingController = require('../controllers/ratingController');
const verifyToken = require('../middlewares/verifyToken');
const validateRequest = require('../middlewares/validateRequest');

const router = express.Router();

function validateRating(req) {
  const fields = {};
  const { bookingId, rating } = req.body || {};

  if (!bookingId || typeof bookingId !== 'string') {
    fields.bookingId = 'bookingId requis.';
  }
  const num = Number(rating);
  if (!Number.isFinite(num) || num < 1 || num > 5) {
    fields.rating = 'La note doit être comprise entre 1 et 5.';
  }

  return Object.keys(fields).length > 0 ? fields : null;
}

router.post('/', verifyToken, validateRequest(validateRating), ratingController.submit);

module.exports = router;
