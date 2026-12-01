/**
 * Normalize Moroccan phone numbers to E.164 (+212XXXXXXXXX).
 * Accepts: 06..., 07..., 05..., +2126..., 002126..., 2126..., with spaces/dashes.
 * Returns null if invalid.
 */
function normalizeMoroccanPhone(raw) {
  if (!raw || typeof raw !== 'string') return null;

  let cleaned = raw.trim().replace(/[\s\-().]/g, '');

  if (cleaned.startsWith('00212')) {
    cleaned = '+212' + cleaned.slice(5);
  } else if (cleaned.startsWith('212') && cleaned.length >= 12) {
    cleaned = '+' + cleaned;
  } else if (cleaned.startsWith('0') && cleaned.length === 10) {
    cleaned = '+212' + cleaned.slice(1);
  }

  // Must match +212 followed by 5, 6, or 7 and 8 digits
  if (!/^\+212[567]\d{8}$/.test(cleaned)) {
    return null;
  }

  return cleaned;
}

module.exports = { normalizeMoroccanPhone };
