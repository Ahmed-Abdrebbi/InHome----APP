const bookingRepository = require('../repositories/bookingRepository');
const locationRepository = require('../repositories/locationRepository');
const AppError = require('../utils/AppError');

const ACTIVE_TRACKING_STATUSES = ['MATCHED', 'EN_ROUTE', 'ARRIVED', 'IN_PROGRESS'];

async function updateLocation(bookingId, user, { latitude, longitude }) {
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new AppError('Réservation introuvable.', 404);
  }
  if (booking.assigned_worker_id !== user.id) {
    throw new AppError("Seul l'artisan assigné peut partager sa position.", 403);
  }
  if (!ACTIVE_TRACKING_STATUSES.includes(booking.status)) {
    throw new AppError('Le suivi GPS est disponible uniquement pour une mission active.', 409);
  }

  const row = await locationRepository.upsert({
    bookingId,
    workerId: user.id,
    latitude: Number(latitude),
    longitude: Number(longitude),
  });

  return {
    success: true,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

async function getLocation(bookingId, user) {
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new AppError('Réservation introuvable.', 404);
  }
  if (booking.client_id !== user.id && booking.assigned_worker_id !== user.id) {
    throw new AppError('Accès refusé à la position de cette mission.', 403);
  }

  const row = await locationRepository.findByBookingId(bookingId);
  if (!row) {
    return null;
  }

  return {
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

module.exports = {
  updateLocation,
  getLocation,
};
