const express = require('express');
const router = express.Router();
const { getMyProfile, getMyAttendance, getDashboardSummary } = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('student'));

router.get('/profile', getMyProfile);
router.get('/attendance', getMyAttendance);
router.get('/summary', getDashboardSummary); // <-- ADD THIS

module.exports = router;