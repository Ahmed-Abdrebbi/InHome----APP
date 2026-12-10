const aiService = require('../services/aiService');

async function match(req, res) {
  const result = aiService.matchService(req.body?.query || '');
  res.json(result);
}

async function chat(req, res) {
  const result = aiService.chat(req.body?.message || '');
  res.json(result);
}

module.exports = {
  match,
  chat,
};
