const crypto = require('crypto');
const db = require('../config/db');
const bookingRepository = require('../repositories/bookingRepository');
const offerRepository = require('../repositories/offerRepository');
const { mapOffer, mapBooking } = require('../utils/mappers');
const AppError = require('../utils/AppError');

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function getOffersForBooking(bookingId, user) {
  await bookingRepository.expireOverduePending();
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new AppError('Réservation introuvable.', 404);
  }

  if (booking.client_id === user.id) {
    const rows = await offerRepository.findByBookingId(bookingId);
    return rows.map(mapOffer);
  }

  if (user.role === 'WORKER' || user.role === 'BOTH') {
    const rows = await offerRepository.findByBookingId(bookingId, user.id);
    return rows.map(mapOffer);
  }

  throw new AppError('Accès refusé aux offres de cette réservation.', 403);
}

async function sendOffer(bookingId, worker, { price, etaMinutes = 20, message = '' }) {
  await bookingRepository.expireOverduePending();
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new AppError('Réservation introuvable.', 404);
  }

  if (booking.client_id === worker.id) {
    throw new AppError('Vous ne pouvez pas envoyer une offre sur votre propre demande.', 400);
  }

  if (booking.status !== 'PENDING') {
    throw new AppError("Cette demande n'accepte plus de nouvelles offres.", 409);
  }

  const existing = await offerRepository.findByBookingAndProvider(bookingId, worker.id);
  if (existing && existing.status !== 'PENDING') {
    throw new AppError('Votre offre a déjà été traitée.', 409);
  }

  const distanceKm =
    worker.latitude != null && worker.longitude != null
      ? haversineKm(worker.latitude, worker.longitude, booking.latitude, booking.longitude)
      : 1.5;

  const offer = await offerRepository.upsertOffer({
    id: `off_${crypto.randomUUID()}`,
    bookingId,
    providerId: worker.id,
    price: Math.round(Number(price)),
    etaMinutes: Math.round(Number(etaMinutes) || 20),
    message: String(message || ''),
    providerDistanceKm: Math.round(distanceKm * 100) / 100,
  });

  return mapOffer(offer);
}

async function acceptOffer(offerId, clientUser) {
  return db.withTransaction(async (tx) => {
    const offerRes = await tx.query('SELECT * FROM offers WHERE id = $1 FOR UPDATE', [offerId]);
    const offerRow = offerRes.rows[0];
    if (!offerRow) {
      throw new AppError('Offre introuvable.', 404);
    }

    const bookingRes = await tx.query('SELECT * FROM bookings WHERE id = $1 FOR UPDATE', [
      offerRow.booking_id,
    ]);
    const bookingRow = bookingRes.rows[0];
    if (!bookingRow) {
      throw new AppError('Réservation introuvable.', 404);
    }

    if (bookingRow.client_id !== clientUser.id) {
      throw new AppError('Seul le client propriétaire peut accepter cette offre.', 403);
    }

    if (bookingRow.status === 'PENDING' && new Date(bookingRow.expires_at) < new Date()) {
      throw new AppError('Cette réservation a expiré.', 409);
    }

    if (bookingRow.status !== 'PENDING' || offerRow.status !== 'PENDING') {
      throw new AppError('Cette réservation ou cette offre a déjà été acceptée.', 409);
    }

    await tx.query(
      `UPDATE offers SET status = 'ACCEPTED', updated_at = NOW() WHERE id = $1`,
      [offerId]
    );

    await tx.query(
      `UPDATE offers
       SET status = 'REJECTED', updated_at = NOW()
       WHERE booking_id = $1 AND id <> $2 AND status = 'PENDING'`,
      [bookingRow.id, offerId]
    );

    await tx.query(
      `UPDATE bookings
       SET status = 'MATCHED',
           final_price = $2,
           assigned_worker_id = $3,
           updated_at = NOW()
       WHERE id = $1`,
      [bookingRow.id, offerRow.price, offerRow.provider_id]
    );

    // Seed initial system welcome message for the booking chat
    await tx.query(
      `INSERT INTO messages (id, booking_id, sender_id, sender_name, text, is_system)
       VALUES ($1, $2, NULL, 'InHome', $3, TRUE)`,
      [
        `msg_${crypto.randomUUID()}`,
        bookingRow.id,
        'La réservation est confirmée. Vous pouvez échanger directement avec votre artisan.',
      ]
    );

    const updatedOffer = await offerRepository.findById(offerId, tx);
    const updatedBooking = await bookingRepository.findById(bookingRow.id, tx);

    return {
      offer: mapOffer(updatedOffer),
      booking: mapBooking(updatedBooking),
    };
  });
}

module.exports = {
  getOffersForBooking,
  sendOffer,
  acceptOffer,
};
