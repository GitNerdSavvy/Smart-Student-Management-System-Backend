const express = require('express');
const router = express.Router();
const { 
  createFee, 
  getStudentFees, 
  getAllFees,
  createCheckoutSession,
  verifyPayment
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/admin')
  .get(protect, authorize('admin'), getAllFees)
  .post(protect, authorize('admin'), createFee);

router.route('/student')
  .get(protect, authorize('student'), getStudentFees);

router.route('/create-checkout-session')
  .post(protect, authorize('student'), createCheckoutSession);

router.route('/verify')
  .post(protect, authorize('student'), verifyPayment);

module.exports = router;