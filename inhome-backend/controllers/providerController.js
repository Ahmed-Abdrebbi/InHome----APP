const providerService = require('../services/providerService');

async function getNearby(req, res) {
  const providers = await providerService.getNearbyProviders(req.query);
  res.json(providers);
}

module.exports = {
  getNearby,
};
