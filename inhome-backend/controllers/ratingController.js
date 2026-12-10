const ratingService = require('../services/ratingService');

async function submit(req, res) {
  const rating = await ratingService.submitRating(req.user, req.body);
  res.status(201).json(rating);
}

module.exports = {
  submit,
};
