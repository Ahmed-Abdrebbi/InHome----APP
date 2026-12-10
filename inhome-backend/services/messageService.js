const crypto = require('crypto');
const bookingRepository = require('../repositories/bookingRepository');
const messageRepository = require('../repositories/messageRepository');
const { mapMessage } = require('../utils/mappers');
const AppError = require('../utils/AppError');

async function assertParticipant(bookingId, user) {
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) {
    throw new AppError('Réservation introuvable.', 404);
  }
  if (booking.client_id !== user.id && booking.assigned_worker_id !== user.id) {
    throw new AppError('Accès refusé aux messages de cette réservation.', 403);
  }
  return booking;
}

async function getMessages(bookingId, user, since) {
  await assertParticipant(bookingId, user);

  let sinceIso = null;
  if (since) {
    const parsed = new Date(since);
    if (Number.isNaN(parsed.getTime())) {
      throw new AppError('Paramètre "since" invalide (ISO date attendue).', 400);
    }
    sinceIso = parsed.toISOString();
  }

  const rows = await messageRepository.findByBookingId(bookingId, sinceIso);
  return rows.map(mapMessage);
}

async function sendMessage(bookingId, user, text) {
  await assertParticipant(bookingId, user);

  const row = await messageRepository.create({
    id: `msg_${crypto.randomUUID()}`,
    bookingId,
    senderId: user.id,
    senderName: user.full_name,
    text: text.trim(),
    isSystem: false,
  });

  return mapMessage(row);
}

module.exports = {
  getMessages,
  sendMessage,
};
