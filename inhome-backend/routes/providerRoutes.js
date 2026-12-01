const express = require('express');
const providerController = require('../controllers/providerController');
const verifyToken = require('../middlewares/verifyToken');

const router = express.Router();

router.get('/nearby', verifyToken, providerController.getNearby);

module.exports = router;
