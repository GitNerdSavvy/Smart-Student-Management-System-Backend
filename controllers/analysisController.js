const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

const getAtRiskStudents = async (req, res) => {
  try {
    const students = await Student.find({}).populate('user', 'name');
    const atRiskList = [];

    for (const student of students) {
      const attendanceRecords = await Attendance.find({ student: student._id });
      
      const totalClasses = attendanceRecords.length;
      const presentCount = attendanceRecords.filter(r => r.status === 'Present').length;
      const attendancePercentage = totalClasses > 0 ? (presentCount / totalClasses) * 100 : 100;

      if (attendancePercentage < 75) {
        atRiskList.push({
          studentName: student.user.name,
          studentId: student.studentId,
          riskLevel: 'Medium',
          reason: `Low Attendance (${attendancePercentage.toFixed(0)}%)`
        });
      }

      const hasFailingGrade = student.grades.some(g => g.grade === 'F');
      if (hasFailingGrade) {
        atRiskList.push({
          studentName: student.user.name,
          studentId: student.studentId,
          riskLevel: 'High',
          reason: 'Failing one or more courses'
        });
      }
    }
    
    res.json(atRiskList);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { getAtRiskStudents };