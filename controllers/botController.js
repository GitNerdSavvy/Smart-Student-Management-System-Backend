const { NlpManager } = require('node-nlp');
const fs = require('fs');
const path = require('path');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Complaint = require('../models/Complaint');

const modelPath = path.join(__dirname, '..', 'model.nlp');
const manager = new NlpManager({ languages: ['en'], forceNER: true });

const trainAndSave = async () => {
  manager.addDocument('en', 'show me my grades', 'get.grades');
  manager.addDocument('en', 'what are my marks', 'get.grades');
  manager.addDocument('en', 'did I pass?', 'get.grades');

  manager.addDocument('en', 'show my attendance', 'get.attendance');
  manager.addDocument('en', 'what is my attendance', 'get.attendance');
  manager.addDocument('en', 'how many classes did I miss', 'get.attendance');
  
  manager.addDocument('en', 'how many complaints are pending', 'get.complaints.admin');
  manager.addDocument('en', 'show pending complaints', 'get.complaints.admin');

  manager.addDocument('en', 'how many complaints do I have', 'get.complaints.teacher');
  manager.addDocument('en', 'show my new complaints', 'get.complaints.teacher');

  manager.addDocument('en', 'hello', 'greetings.hello');
  manager.addDocument('en', 'hi', 'greetings.hello');

  manager.addAnswer('en', 'get.grades', 'Fetching your grades...');
  manager.addAnswer('en', 'get.attendance', 'Looking up your attendance...');
  manager.addAnswer('en', 'get.complaints.admin', 'Checking the complaint queue...');
  manager.addAnswer('en', 'get.complaints.teacher', 'Checking your assigned complaints...');
  manager.addAnswer('en', 'greetings.hello', 'Hello! How can I help you?');
  manager.addAnswer('en', 'None', "Sorry, I don't understand. You can ask me about your grades or attendance.");
  
  await manager.train();
  manager.save(modelPath);
  console.log('Bot trained and model saved.');
};

if (fs.existsSync(modelPath)) {
  manager.load(modelPath);
  console.log('AI Bot model loaded.');
} else {
  trainAndSave();
}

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

const handleBotQuery = async (req, res) => {
  const { text, userId, userRole } = req.body;

  try {
    const response = await manager.process('en', text);
    const intent = response.intent;
    
    if (userRole === 'student' && (intent === 'get.grades' || intent === 'get.attendance')) {
      const student = await Student.findOne({ user: userId });
      if (!student) {
        return res.json({ answer: "Your student profile isn't linked. I can't find your data." });
      }

      if (intent === 'get.grades') {
        const gpa = calculateGPA(student.grades);
        const failingCourses = student.grades.filter(g => g.grade === 'F').length;
        return res.json({ answer: `Your current GPA is ${gpa}. You are failing ${failingCourses} courses.` });
      }
      
      if (intent === 'get.attendance') {
        const attendanceRecords = await Attendance.find({ student: student._id });
        const attendance = calculateAttendance(attendanceRecords);
        return res.json({ answer: `Your overall attendance is ${attendance}.` });
      }
    }

    if (userRole === 'admin' && intent === 'get.complaints.admin') {
      const count = await Complaint.countDocuments({ status: 'Pending' });
      return res.json({ answer: `There are currently ${count} pending complaints in the system.` });
    }

    if (userRole === 'teacher' && intent === 'get.complaints.teacher') {
      const count = await Complaint.countDocuments({ recipient: userId, status: 'Pending' });
      return res.json({ answer: `You have ${count} pending complaints assigned to you.` });
    }
    
    return res.json({ answer: response.answer || "I'm not sure how to help with that." });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Bot Error' });
  }
};

module.exports = { handleBotQuery };