const deviceService = require('../services/deviceService');

async function register(req, res) {
  const result = await deviceService.registerDevice(req.user.id, req.body);
  res.status(201).json(result);
}

module.exports = {
  register,
};
