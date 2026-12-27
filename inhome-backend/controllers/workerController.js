const workerService = require('../services/workerService');

async function getMe(req, res) {
  const profile = workerService.getProfile(req.user);
  res.json(profile);
}

async function updateMe(req, res) {
  const profile = await workerService.updateProfile(req.user, req.body);
  res.json(profile);
}

async function updateAvailability(req, res) {
  const result = await workerService.updateAvailability(req.user, req.body.isOnline);
  res.json(result);
}

async function getEarnings(req, res) {
  const earnings = await workerService.getEarnings(req.user.id);
  res.json(earnings);
}

async function getCommissions(req, res) {
  const commissions = await workerService.getCommissions(req.user.id);
  res.json(commissions);
}

async function getVerification(req, res) {
  const status = workerService.getVerificationStatus(req.user);
  res.json(status);
}

async function submitVerification(req, res) {
  const status = await workerService.submitVerification(req.user, req.files);
  res.status(201).json(status);
}

module.exports = {
  getMe,
  updateMe,
  updateAvailability,
  getEarnings,
  getCommissions,
  getVerification,
  submitVerification,
};
