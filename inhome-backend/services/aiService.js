const env = require('../config/env');
const { getCategoryById } = require('../utils/categories');

const CATEGORY_IDS = [
  'plomberie',
  'electricite',
  'peinture',
  'menage',
  'climatisation',
  'demenagement',
  'menuiserie',
  'jardinage',
  'autre',
];

function matchServiceStub(query = '') {
  const q = String(query || '').toLowerCase();

  let matchedId = 'autre';
  if (
    q.includes('fuite') ||
    q.includes('eau') ||
    q.includes('robinet') ||
    q.includes('robini') ||
    /\bma\b/.test(q) ||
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

function chatStub(message = '') {
  const match = matchServiceStub(message);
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

function extractTextFromClaudeResponse(data) {
  if (!data || !Array.isArray(data.content)) return '';
  return data.content
    .filter((block) => block && block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text)
    .join('\n')
    .trim();
}

function parseJsonObject(rawText) {
  if (!rawText) return null;
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

async function callClaude(prompt, systemPrompt) {
  const res = await fetch('[https://api.anthropic.com/v1/messages](https://api.anthropic.com/v1/messages)', {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-3-5-haiku-latest',
      max_tokens: 300,
      ...(systemPrompt ? { system: systemPrompt } : {}),
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(`Claude API error ${res.status}: ${errBody}`);
  }

  const data = await res.json();
  return extractTextFromClaudeResponse(data);
}

async function matchService(query = '') {
  const fallback = matchServiceStub(query);

  if (!env.ANTHROPIC_API_KEY) {
    return fallback;
  }

  try {
    const prompt = [
      'Classify this home-service request into one of these categoryId values:',
      CATEGORY_IDS.join(', '),
      'Return ONLY a valid JSON object with keys:',
      'categoryId (string), confidence (number 0..1), suggestedPriceMin (number in DH), suggestedPriceMax (number in DH), explanation (string).',
      `User query: "${String(query)}"`,
    ].join('\n');

    const text = await callClaude(
      prompt,
      'You are the assistant for InHome.ma in Morocco. Respond strictly in valid JSON.'
    );
    const parsed = parseJsonObject(text);

    if (!parsed) {
      return fallback;
    }

    const rawId = String(parsed.categoryId || parsed.category || '').toLowerCase().trim();
    const matchedId = CATEGORY_IDS.includes(rawId) ? rawId : fallback.category.id;
    const category = getCategoryById(matchedId);

    const confidenceNum = Number(parsed.confidence);
    const confidence =
      Number.isFinite(confidenceNum) && confidenceNum >= 0 && confidenceNum <= 1
        ? confidenceNum
        : fallback.confidence;

    const baseMin = Math.round(category.suggestedPrice * 0.8);
    const baseMax = Math.round(category.suggestedPrice * 1.3);

    const minNum = Number(parsed.suggestedPriceMin);
    const maxNum = Number(parsed.suggestedPriceMax);
    const suggestedPriceMin =
      Number.isFinite(minNum) && minNum > 0 ? Math.round(minNum) : baseMin;
    const suggestedPriceMax =
      Number.isFinite(maxNum) && maxNum >= suggestedPriceMin
        ? Math.round(maxNum)
        : Math.max(suggestedPriceMin + 50, baseMax);

    const explanation =
      typeof parsed.explanation === 'string' && parsed.explanation.trim()
        ? parsed.explanation.trim()
        : `D'après votre description, il s'agit d'une intervention en ${category.name}.`;

    return {
      category,
      confidence,
      suggestedPriceMin,
      suggestedPriceMax,
      explanation,
    };
  } catch (err) {
    console.warn('[aiService.matchService] Falling back to stub:', err.message);
    return fallback;
  }
}

async function chat(message = '') {
  const fallbackResult = chatStub(message);

  if (!env.ANTHROPIC_API_KEY) {
    return fallbackResult;
  }

  try {
    const prompt = String(message);
    const replyText = await callClaude(
      prompt,
      'You are the helpful AI assistant for InHome.ma, a home services marketplace in Morocco (prices in DH). Reply concisely and clearly.'
    );

    const reply = replyText || fallbackResult.reply;

    return {
      reply,
      message: reply,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    console.warn('[aiService.chat] Falling back to stub:', err.message);
    return fallbackResult;
  }
}

module.exports = {
  matchService,
  chat,
  matchServiceStub,
  chatStub,
};