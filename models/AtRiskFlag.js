const mongoose = require('mongoose');

const atRiskFlagSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  reason: {
    type: String,
    required: true,
  },
  riskLevel: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    required: true,
  },
  status: {
    type: String,
    enum: ['Active', 'Resolved'],
    default: 'Active',
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    default: null
  }
}, {
  timestamps: true,
});

const AtRiskFlag = mongoose.model('AtRiskFlag', atRiskFlagSchema);
module.exports = AtRiskFlag;