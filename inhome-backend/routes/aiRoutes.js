const express = require('express');
const aiController = require('../controllers/aiController');
const verifyToken = require('../middlewares/verifyToken');

const router = express.Router();

router.use(verifyToken);

router.post('/match', aiController.match);
router.post('/chat', aiController.chat);

module.exports = router;
