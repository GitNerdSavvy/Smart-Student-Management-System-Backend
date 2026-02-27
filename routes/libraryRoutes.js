const express = require('express');
const router = express.Router();
const {
  getAllBooks,
  getMyCheckedOutBooks,
  createBook,
  updateBook,
  deleteBook,
} = require('../controllers/libraryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getAllBooks);

router.route('/mybooks')
  .get(protect, authorize('student', 'teacher'), getMyCheckedOutBooks);

router.route('/admin')
  .post(protect, authorize('admin'), createBook);

router.route('/admin/:id')
  .put(protect, authorize('admin'), updateBook)
  .delete(protect, authorize('admin'), deleteBook);

module.exports = router;