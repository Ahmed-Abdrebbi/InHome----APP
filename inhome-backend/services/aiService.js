// v1 stub: keyword-based matching & canned chat for Darija/French
const { getCategoryById } = require('../utils/categories');

function matchService(query = '') {
  const q = String(query || '').toLowerCase();

  let matchedId = 'autre';
  if (
    q.includes('fuite') ||
    q.includes('eau') ||
    q.includes('robinet') ||
    q.includes('robini') ||
    q.includes('ma') ||
    q.includes('plomb')
  ) {
    matchedId = 'plomberie';
  } else if (
    q.includes('courant') ||
    q.includes('lumiere') ||
    q.includes('dow') ||
    q.includes('prise') ||
    q.includes('disjoncteur') ||
    q.includes('electr')
  ) {
    matchedId = 'electricite';
  } else if (
    q.includes('peint') ||
    q.includes('sbayghi') ||
    q.includes('mur') ||
    q.includes('7it')
  ) {
    matchedId = 'peinture';
  } else if (
    q.includes('menage') ||
    q.includes('khdama') ||
    q.includes('neta') ||
    q.includes('prop')
  ) {
    matchedId = 'menage';
  } else if (q.includes('clim') || q.includes('froid') || q.includes('sokhon')) {
    matchedId = 'climatisation';
  } else if (
    q.includes('meuble') ||
    q.includes('carton') ||
    q.includes('r7il') ||
    q.includes('deplace')
  ) {
    matchedId = 'demenagement';
  } else if (
    q.includes('serrure') ||
    q.includes('bab') ||
    q.includes('porte') ||
    q.includes('sarout')
  ) {
    matchedId = 'menuiserie';
  } else if (q.includes('jardin') || q.includes('gazon') || q.includes('plante')) {
    matchedId = 'jardinage';
  }

  const category = getCategoryById(matchedId);

  return {
    category,
    confidence: matchedId === 'autre' ? 0.65 : 0.94,
    suggestedPriceMin: Math.round(category.suggestedPrice * 0.8),
    suggestedPriceMax: Math.round(category.suggestedPrice * 1.3),
    explanation: `D'après votre description, il s'agit d'une intervention en ${category.name}.`,
  };
}

function chat(message = '') {
  const match = matchService(message);
  const reply = [
    `Salam! D'après ce que vous m'expliquez ("${String(message).trim()}"), voici mes recommandations :`,
    `1. Métier recommandé : ${match.category.name}.`,
    `2. Tarif estimé à Casablanca : entre ${match.suggestedPriceMin} DH et ${match.suggestedPriceMax} DH.`,
    `3. Astuce : Précisez bien votre quartier et l'urgence lors de la demande.`,
  ].join('\n');

  return {
    reply,
    message: reply,
    timestamp: new Date().toISOString(),
  };
}

module.exports = {
  matchService,
  chat,
};
