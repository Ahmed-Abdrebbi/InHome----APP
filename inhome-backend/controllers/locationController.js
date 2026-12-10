const locationService = require('../services/locationService');

async function updateLocation(req, res) {
  const result = await locationService.updateLocation(req.params.id, req.user, req.body);
  res.json(result);
}

async function getLocation(req, res) {
  const location = await locationService.getLocation(req.params.id, req.user);
  res.json(location);
}

module.exports = {
  updateLocation,
  getLocation,
};
