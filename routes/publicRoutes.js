const express = require('express');
const router = express.Router();
const { getPublicTeacherList } = require('../controllers/publicController');
const { protect } = require('../middleware/authMiddleware');

router.get('/teachers', protect, getPublicTeacherList);

module.exports = router;