const offerService = require('../services/offerService');

async function getForBooking(req, res) {
  const offers = await offerService.getOffersForBooking(req.params.id, req.user);
  res.json(offers);
}

async function createForBooking(req, res) {
  const offer = await offerService.sendOffer(req.params.id, req.user, req.body);
  res.status(201).json(offer);
}

async function accept(req, res) {
  const result = await offerService.acceptOffer(req.params.id, req.user);
  res.json(result);
}

module.exports = {
  getForBooking,
  createForBooking,
  accept,
};
