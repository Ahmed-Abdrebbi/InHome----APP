const bookingService = require('../services/bookingService');

async function create(req, res) {
  const booking = await bookingService.createBooking(req.user, req.body);
  res.status(201).json(booking);
}

async function getMine(req, res) {
  const bookings = await bookingService.getMyBookings(req.user);
  res.json(bookings);
}

async function getNearby(req, res) {
  const bookings = await bookingService.getNearbyFeed(req.user, req.query);
  res.json(bookings);
}

async function getById(req, res) {
  const booking = await bookingService.getBookingById(req.params.id, req.user);
  res.json(booking);
}

async function updatePrice(req, res) {
  const booking = await bookingService.updateBookingPrice(req.params.id, req.user, req.body);
  res.json(booking);
}

async function cancel(req, res) {
  const booking = await bookingService.cancelBooking(
    req.params.id,
    req.user,
    req.body?.reason
  );
  res.json(booking);
}

async function updateStatus(req, res) {
  const booking = await bookingService.updateBookingStatus(
    req.params.id,
    req.user,
    req.body.status
  );
  res.json(booking);
}

module.exports = {
  create,
  getMine,
  getNearby,
  getById,
  updatePrice,
  cancel,
  updateStatus,
};
