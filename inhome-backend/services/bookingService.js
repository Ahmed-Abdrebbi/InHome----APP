const crypto = require('crypto');
const env = require('../config/env');
const db = require('../config/db');
const bookingRepository = require('../repositories/bookingRepository');
const userRepository = require('../repositories/userRepository');
const pushService = require('./pushService');
const { mapBooking } = require('../utils/mappers');
const AppError = require('../utils/AppError');

const ALLOWED_TRANSITIONS = {
  MATCHED: ['EN_ROUTE'],
  EN_ROUTE: ['ARRIVED'],
  ARRIVED: ['IN_PROGRESS'],
  IN_PROGRESS: ['COMPLETED'],
};

async function createBooking(clientUser, payload) {
  const {
    categoryId,
    address,
    latitude,
    longitude,
    proposedPrice,
    description = '',
    tier = 'STANDARD',
    serviceTypes = [],
    materialIncluded = false,
    photoUrls = [],
  } = payload;

  const normalizedTier = String(tier || 'STANDARD').toUpperCase();
  if (!['STANDARD', 'URGENT', 'ESTIMATE'].includes(normalizedTier)) {
    throw new AppError('Tier invalide.', 400, {
      tier: 'Valeurs acceptées: STANDARD, URGENT, ESTIMATE',
    });
  }

  const booking = await bookingRepository.create({
    id: `bk_${crypto.randomUUID()}`,
    clientId: clientUser.id,
    categoryId: String(categoryId).trim(),
    address: String(address).trim(),
    latitude: Number(latitude),
    longitude: Number(longitude),
    proposedPrice: Math.round(Number(proposedPrice)),
    description: String(description || ''),
    tier: normalizedTier,
    serviceTypes: Array.isArray(serviceTypes) ? serviceTypes : [],
    materialIncluded: Boolean(materialIncluded),
    photoUrls: Array.isArray(photoUrls) ? photoUrls : [],
  });

  const mapped = mapBooking(booking);

  // Fire-and-forget push to matching online workers
  userRepository
    .findNearbyWorkers({
      latitude: Number(latitude),
      longitude: Number(longitude),
      category: String(categoryId).trim(),
      radiusKm: 25,
    })
    .then((workers) => {
      const workerIds = workers.map((w) => w.id).filter((id) => id !== clientUser.id);
      if (workerIds.length > 0) {
        return pushService.sendPushNotifications(workerIds, {
          title: 'Nouvelle demande près de vous',
          body: `${mapped.categoryId} • ${mapped.proposedPrice} DH`,
          data: { screen: 'WorkerRequestDetail', bookingId: mapped.id },
        });
      }
    })
    .catch(() => {});

  return mapped;
}

async function getMyBookings(user) {
  await bookingRepository.expireOverduePending();
  const rows = await bookingRepository.findMine(user.id);
  return rows.map((row) => mapBooking(row));
}

async function getNearbyFeed(worker, { category, lat, latitude, lng, longitude, radiusKm }) {
  await bookingRepository.expireOverduePending();

  const resolvedLat =
    lat !== undefined ? Number(lat) : latitude !== undefined ? Number(latitude) : worker.latitude;
  const resolvedLng =
    lng !== undefined ? Number(lng) : longitude !== undefined ? Number(longitude) : worker.longitude;
  const resolvedRadius = radiusKm !== undefined ? Number(radiusKm) : worker.service_radius_km || 25;

  const rows = await bookingRepository.findNearbyFeed({
    workerId: worker.id,
    category: category || null,
    latitude: Number.isFinite(resolvedLat) ? resolvedLat : null,
    longitude: Number.isFinite(resolvedLng) ? resolvedLng : null,
    radiusKm: Number.isFinite(resolvedRadius) ? resolvedRadius : 25,
  });

  const requireApproved = env.REQUIRE_VERIFIED_WORKERS && worker.verification_status !== 'APPROVED';

  return rows
    .filter((row) => !requireApproved || row.assigned_worker_id === worker.id)
    .map((row) => {
      const isAssigned = row.assigned_worker_id === worker.id;
      return mapBooking(row, { redactSensitive: !isAssigned && row.status === 'PENDING' });
    });
}

async function getBookingById(bookingId, user) {
  await bookingRepository.expireOverduePending();
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new AppError('Réservation introuvable.', 404);
  }

  const isClient = booking.client_id === user.id;
  const isAssignedWorker = booking.assigned_worker_id === user.id;
  const isWorkerUser = user.role === 'WORKER' || user.role === 'BOTH';

  if (isClient || isAssignedWorker) {
    return mapBooking(booking, { redactSensitive: false });
  }

  if (isWorkerUser && booking.status === 'PENDING') {
    return mapBooking(booking, { redactSensitive: true });
  }

  throw new AppError('Accès refusé à cette réservation.', 403);
}

async function updateBookingPrice(bookingId, user, payload) {
  await bookingRepository.expireOverduePending();
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new AppError('Réservation introuvable.', 404);
  }
  if (booking.client_id !== user.id) {
    throw new AppError('Seul le client peut modifier le prix proposé.', 403);
  }
  if (booking.status !== 'PENDING') {
    throw new AppError('Impossible de modifier le prix après acceptation ou clôture.', 409);
  }

  const nextPrice = Math.round(Number(payload.price ?? payload.proposedPrice));
  if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
    throw new AppError('Le tarif proposé doit être un entier positif.', 400, {
      price: 'Montant invalide',
    });
  }

  const updated = await bookingRepository.updatePrice(bookingId, nextPrice);
  return mapBooking(updated);
}

async function cancelBooking(bookingId, user, reason) {
  await bookingRepository.expireOverduePending();
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new AppError('Réservation introuvable.', 404);
  }

  const isClient = booking.client_id === user.id;
  const isAssignedWorker = booking.assigned_worker_id === user.id;

  if (!isClient && !isAssignedWorker) {
    throw new AppError('Accès refusé.', 403);
  }

  if (['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(booking.status)) {
    throw new AppError(`Impossible d'annuler une réservation au statut ${booking.status}.`, 409);
  }

  if (booking.status === 'IN_PROGRESS') {
    throw new AppError("Impossible d'annuler une intervention déjà en cours.", 409);
  }

  const finalReason =
    typeof reason === 'string' && reason.trim()
      ? reason.trim()
      : isClient
      ? 'Annulé par le client'
      : "Annulé par l'artisan";

  const cancelled = await bookingRepository.cancel(bookingId, finalReason);
  return mapBooking(cancelled);
}

async function updateBookingStatus(bookingId, user, nextStatus) {
  await bookingRepository.expireOverduePending();
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new AppError('Réservation introuvable.', 404);
  }

  const isClient = booking.client_id === user.id;
  const isAssignedWorker = booking.assigned_worker_id === user.id;

  if (!isAssignedWorker && !(isClient && nextStatus === 'COMPLETED')) {
    throw new AppError('Accès refusé pour mettre à jour ce statut.', 403);
  }

  const allowedNext = ALLOWED_TRANSITIONS[booking.status] || [];
  // Allow client on JobTrackingScreen to complete from MATCHED/EN_ROUTE/ARRIVED/IN_PROGRESS?
  // Keep strict state machine for worker, and allow client to mark COMPLETED from IN_PROGRESS or ARRIVED.
  const clientCanComplete =
    isClient && nextStatus === 'COMPLETED' && ['ARRIVED', 'IN_PROGRESS', 'EN_ROUTE', 'MATCHED'].includes(booking.status);

  if (!allowedNext.includes(nextStatus) && !clientCanComplete) {
    throw new AppError(
      `Transition de statut invalide: ${booking.status} -> ${nextStatus}.`,
      409
    );
  }

  const updated = await bookingRepository.updateStatus(bookingId, nextStatus);
  const mapped = mapBooking(updated);

  if (nextStatus === 'COMPLETED' && booking.assigned_worker_id) {
    const finalPrice = Number(mapped.finalPrice || mapped.proposedPrice || 0);
    const amount = Math.round(finalPrice * env.COMMISSION_RATE);
    await db.query(
      `INSERT INTO commissions (id, booking_id, worker_id, final_price, rate, amount, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'DUE')
       ON CONFLICT (booking_id) DO NOTHING`,
      [
        `com_${crypto.randomUUID()}`,
        bookingId,
        booking.assigned_worker_id,
        finalPrice,
        env.COMMISSION_RATE,
        amount,
      ]
    );
  }

  if (isAssignedWorker) {
    pushService.sendPushNotifications([booking.client_id], {
      title: 'Mise à jour de votre intervention',
      body: `Statut: ${nextStatus}`,
      data: { screen: 'JobTracking', bookingId: mapped.id },
    });
  }

  return mapped;
}

module.exports = {
  createBooking,
  getMyBookings,
  getNearbyFeed,
  getBookingById,
  updateBookingPrice,
  cancelBooking,
  updateBookingStatus,
};
