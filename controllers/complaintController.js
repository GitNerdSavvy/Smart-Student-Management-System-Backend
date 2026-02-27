const Complaint = require('../models/Complaint');

const submitComplaint = async (req, res) => {
  try {
    const { title, description, isAnonymous, recipient } = req.body;
    
    const complaint = new Complaint({
      title,
      description,
      isAnonymous,
      recipient: recipient || null,
      user: req.user._id,
    });

    const createdComplaint = await complaint.save();
    res.status(201).json(createdComplaint);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({})
      .populate('user', 'name email')
      .populate('recipient', 'name')
      .sort({ createdAt: -1 });

    const processedComplaints = complaints.map(complaint => {
      if (complaint.isAnonymous) {
        return {
          ...complaint.toObject(),
          user: { _id: null, name: 'Anonymous' }
        };
      }
      return complaint;
    });

    res.json(processedComplaints);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const resolveComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (req.user.role === 'teacher') {
      if (complaint.recipient.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to resolve this complaint' });
      }
    }

    complaint.status = 'Resolved';
    const updatedComplaint = await complaint.save();
    res.json(updatedComplaint);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  submitComplaint,
  getAllComplaints,
  resolveComplaint,
};