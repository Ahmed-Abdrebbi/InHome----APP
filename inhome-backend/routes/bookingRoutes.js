const express = require('express');
const bookingController = require('../controllers/bookingController');
const offerController = require('../controllers/offerController');
const verifyToken = require('../middlewares/verifyToken');
const requireRole = require('../middlewares/requireRole');
const validateRequest = require('../middlewares/validateRequest');

const router = express.Router();

function validateCreateBooking(req) {
  const fields = {};
  const { categoryId, address, latitude, longitude, proposedPrice } = req.body || {};

  if (!categoryId || typeof categoryId !== 'string') {
    fields.categoryId = 'Catégorie requise.';
  }
  if (!address || typeof address !== 'string' || !address.trim()) {
    fields.address = 'Adresse requise.';
  }
  if (latitude === undefined || Number.isNaN(Number(latitude))) {
    fields.latitude = 'Latitude valide requise.';
  }
  if (longitude === undefined || Number.isNaN(Number(longitude))) {
    fields.longitude = 'Longitude valide requise.';
  }
  if (
    proposedPrice === undefined ||
    !Number.isFinite(Number(proposedPrice)) ||
    Number(proposedPrice) <= 0
  ) {
    fields.proposedPrice = 'Prix proposé positif requis (en MAD).';
  }

  return Object.keys(fields).length > 0 ? fields : null;
}

function validateSendOffer(req) {
  const fields = {};
  const { price, etaMinutes } = req.body || {};

  if (price === undefined || !Number.isFinite(Number(price)) || Number(price) <= 0) {
    fields.price = 'Tarif valide requis (en MAD).';
  }
  if (
    etaMinutes !== undefined &&
    (!Number.isFinite(Number(etaMinutes)) || Number(etaMinutes) <= 0)
  ) {
    fields.etaMinutes = 'Délai estimé invalide.';
  }

  return Object.keys(fields).length > 0 ? fields : null;
}

router.use(verifyToken);

router.post('/', requireRole('CLIENT'), validateRequest(validateCreateBooking), bookingController.create);
router.get('/mine', bookingController.getMine);
router.get('/nearby', requireRole('WORKER'), bookingController.getNearby);
router.get('/:id', bookingController.getById);
router.patch('/:id', requireRole('CLIENT'), bookingController.updatePrice);
router.patch('/:id/cancel', bookingController.cancel);

// Offers scoped to a booking
router.get('/:id/offers', offerController.getForBooking);
router.post(
  '/:id/offers',
  requireRole('WORKER'),
  validateRequest(validateSendOffer),
  offerController.createForBooking
);

module.exports = router;
