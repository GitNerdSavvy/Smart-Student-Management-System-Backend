const express = require('express');
const router = express.Router();
const {
  submitComplaint,
  getAllComplaints,
  resolveComplaint,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('student', 'teacher'), submitComplaint);

router.route('/admin')
  .get(protect, authorize('admin'), getAllComplaints);

router.route('/:id/resolve')
  .put(protect, authorize('admin', 'teacher'), resolveComplaint);

module.exports = router;