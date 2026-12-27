const express = require('express');
const aiController = require('../controllers/aiController');
const verifyToken = require('../middlewares/verifyToken');
const { aiLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

router.use(verifyToken);

router.post('/match', aiLimiter, aiController.match);
router.post('/chat', aiLimiter, aiController.chat);

module.exports = router;
