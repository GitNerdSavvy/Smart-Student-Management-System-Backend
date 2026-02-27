const mongoose = require('mongoose');

const libraryRecordSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true,
  },
  checkoutDate: {
    type: Date,
    default: Date.now,
    required: true,
  },
  dueDate: {
    type: Date,
    required: true,
  },
  returnDate: {
    type: Date,
    default: null,
  },
  status: {
    type: String,
    enum: ['Checked Out', 'Returned'],
    default: 'Checked Out',
  },
}, {
  timestamps: true,
});

const LibraryRecord = mongoose.model('LibraryRecord', libraryRecordSchema);
module.exports = LibraryRecord;