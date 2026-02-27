const express = require('express');
const router = express.Router();
const { handleBotQuery } = require('../controllers/botController');
const { protect } = require('../middleware/authMiddleware');

router.post('/query', protect, handleBotQuery);

module.exports = router;