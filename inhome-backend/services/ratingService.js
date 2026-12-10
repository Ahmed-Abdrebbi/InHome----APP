const crypto = require('crypto');
const bookingRepository = require('../repositories/bookingRepository');
const ratingRepository = require('../repositories/ratingRepository');
const { mapRating } = require('../utils/mappers');
const AppError = require('../utils/AppError');

async function submitRating(user, { bookingId, rating, comment = '' }) {
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new AppError('Réservation introuvable.', 404);
  }

  const isClient = booking.client_id === user.id;
  const isAssignedWorker = booking.assigned_worker_id === user.id;

  if (!isClient && !isAssignedWorker) {
    throw new AppError('Accès refusé pour évaluer cette réservation.', 403);
  }

  if (booking.status !== 'COMPLETED') {
    throw new AppError("Vous ne pouvez évaluer qu'une intervention terminée.", 409);
  }

  // Resolve counterpart automatically so worker->client rating works even if client-side omits providerId
  const targetUserId = isClient ? booking.assigned_worker_id : booking.client_id;
  if (!targetUserId) {
    throw new AppError('Aucun destinataire trouvé pour cette évaluation.', 400);
  }

  try {
    const row = await ratingRepository.createWithStatsUpdate({
      id: `rat_${crypto.randomUUID()}`,
      bookingId,
      raterId: user.id,
      providerId: targetUserId,
      rating: Math.round(Number(rating)),
      comment: String(comment || '').trim(),
    });
    return mapRating(row);
  } catch (err) {
    if (err.code === '23505') {
      throw new AppError('Vous avez déjà évalué cette intervention.', 409);
    }
    throw err;
  }
}

module.exports = {
  submitRating,
};
