const aiService = require('../services/aiService');

async function match(req, res, next) {
  try {
    const result = await aiService.matchService(req.body?.query || '');
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

async function chat(req, res, next) {
  try {
    const result = await aiService.chat(req.body?.message || '');
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  match,
  chat,
};