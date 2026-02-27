const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

const calculateGPA = (gradeItems) => {
  const gpaMap = { 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C': 2.0, 'F': 0.0 };
  let totalCredits = 0;
  let totalPoints = 0;

  gradeItems.forEach(item => {
    const credits = 3; 
    const points = gpaMap[item.grade] || 0;
    totalPoints += points * credits;
    totalCredits += credits;
  });

  return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 'N/A';
};

const calculateAttendance = (attendanceRecords) => {
  const totalClasses = attendanceRecords.length;
  if (totalClasses === 0) return '0%';
  
  const presentCount = attendanceRecords.filter(r => r.status === 'Present').length;
  const percentage = ((presentCount / totalClasses) * 100).toFixed(0);
  
  return `${percentage}%`;
};

const getDashboardSummary = async (req, res) => {
  try {
    const studentProfile = await Student.findOne({ user: req.user._id })
      .populate('grades.course', 'courseName courseCode');
      
    if (!studentProfile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const attendanceRecords = await Attendance.find({ student: studentProfile._id });

    const overallGPA = calculateGPA(studentProfile.grades);
    const overallAttendance = calculateAttendance(attendanceRecords);

    res.json({
      gpa: overallGPA,
      attendance: overallAttendance,
      pendingDeadlines: 3, 
      pendingFees: '$150',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getMyProfile = async (req, res) => { 
  try {
    const studentProfile = await Student.findOne({ user: req.user._id })
      .populate('user', 'name email')
      .populate('grades.course', 'courseName courseCode'); 

    if (!studentProfile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    
    res.json(studentProfile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getMyAttendance = async (req, res) => {
  try {
    const studentProfile = await Student.findOne({ user: req.user._id });
    if (!studentProfile) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const attendance = await Attendance.find({ student: studentProfile._id })
      .populate('course', 'courseName');
      
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { 
  getMyProfile, 
  getMyAttendance,
  getDashboardSummary
};