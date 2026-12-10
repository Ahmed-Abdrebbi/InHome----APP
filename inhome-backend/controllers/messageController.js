const messageService = require('../services/messageService');

async function getMessages(req, res) {
  const messages = await messageService.getMessages(
    req.params.id,
    req.user,
    req.query.since
  );
  res.json(messages);
}

async function sendMessage(req, res) {
  const message = await messageService.sendMessage(
    req.params.id,
    req.user,
    req.body.text
  );
  res.status(201).json(message);
}

module.exports = {
  getMessages,
  sendMessage,
};
