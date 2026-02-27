const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
  getAllEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { storage } = require('../config/cloudinary');

const upload = multer({ storage });

router.route('/')
  .get(protect, getAllEvents)
  .post(protect, authorize('admin'), upload.single('image'), createEvent);

router.route('/:id')
  .put(protect, authorize('admin'), upload.single('image'), updateEvent)
  .delete(protect, authorize('admin'), deleteEvent);

module.exports = router;