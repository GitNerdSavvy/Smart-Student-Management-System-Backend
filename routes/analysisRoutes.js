const express = require('express');
const router = express.Router();
const { getAtRiskStudents } = require('../controllers/analysisController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/at-risk')
  .get(protect, authorize('admin'), getAtRiskStudents);

module.exports = router;