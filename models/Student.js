const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  // Link to the main User model
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
    unique: true,
  },
  studentId: {
    type: String,
    required: true,
    unique: true,
  },
  department: {
    type: String,
    required: true,
  },
  year: {
    type: Number,
    required: true,
  },

  grades: [
    {
      course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
      grade: { type: String, enum: ['A', 'A-', 'B+', 'B', 'B-', 'C', 'F'] }
    }
  ],
}, {
  timestamps: true,
});

const Student = mongoose.model('Student', studentSchema);
module.exports = Student;