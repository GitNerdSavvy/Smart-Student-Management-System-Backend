const Teacher = require('../models/Teacher');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const csv = require('csv-parser');
const fs = require('fs');
const mongoose = require('mongoose');

const getMyProfile = async (req, res) => {
  try {
    const teacherProfile = await Teacher.findOne({ user: req.user._id }).populate('user', 'name email');
    if (!teacherProfile) {
      return res.status(404).json({ message: 'Teacher profile not found' });
    }
    res.json(teacherProfile);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getMyCourses = async (req, res) => {
  try {
    const teacherProfile = await Teacher.findOne({ user: req.user._id });
    if (!teacherProfile) {
      return res.status(404).json({ message: 'Teacher profile not found' });
    }
    
    const courses = await Course.find({ teacher: teacherProfile._id }).select('courseName courseCode');
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getStudentsByCourse = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const course = await Course.findById(courseId).populate({
      path: 'students',
      select: 'user studentId',
      populate: {
        path: 'user',
        select: 'name'
      }
    });

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json(course.students);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getStudentCountForCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId).select('students');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    res.json({ count: course.students.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getAttendanceForCourse = async (req, res) => {
  try {
    const { courseId, date } = req.query;
    if (!courseId || !date) {
      return res.status(400).json({ message: 'Course ID and date are required.' });
    }

    const attendanceRecords = await Attendance.find({ 
      course: new mongoose.Types.ObjectId(courseId), 
      date: new Date(date) 
    });
    
    const statusMap = attendanceRecords.reduce((acc, record) => {
      acc[record.student.toString()] = record.status;
      return acc;
    }, {});
    
    res.json(statusMap);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const submitAttendance = async (req, res) => {
  const { courseId, date, records } = req.body;
  
  try {
    const attendanceRecords = records.map(record => ({
      course: courseId,
      student: record.studentId,
      date: new Date(date),
      status: record.status
    }));

    await Attendance.insertMany(attendanceRecords, { ordered: false });
    
    res.status(201).json({ message: 'Attendance submitted successfully' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Attendance for this date already exists.' });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const uploadAttendance = async (req, res) => {
  const { courseId, date } = req.body;
  const filePath = req.file.path;

  if (!courseId || !date || !req.file) {
    return res.status(400).json({ message: 'Please provide course, date, and file.' });
  }

  const results = [];
  const errors = [];
  let processedCount = 0;

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      fs.unlinkSync(filePath);

      for (const row of results) {
        try {
          const user = await User.findOne({ email: row.email });
          if (!user) {
            errors.push(`User not found: ${row.email}`);
            continue;
          }

          const student = await Student.findOne({ user: user._id });
          if (!student) {
            errors.push(`Student profile not found: ${row.email}`);
            continue;
          }

          const status = row.status.toLowerCase() === 'present' ? 'Present' : 'Absent';

          await Attendance.updateOne(
            { course: courseId, student: student._id, date: new Date(date) },
            { status: status },
            { upsert: true }
          );
          processedCount++;
        } catch (err) {
          errors.push(`Error processing ${row.email}: ${err.message}`);
        }
      }

      res.status(201).json({ 
        message: `${processedCount} records updated.`,
        errors: errors
      });
    });
};

const recordAttendanceQuick = async (req, res) => {
  const { courseId, studentId, date, status } = req.body;

  if (!status || status === 'Unknown') {
    await Attendance.deleteOne({ course: courseId, student: studentId, date: new Date(date) });
    return res.status(200).json({ message: 'Attendance reset' });
  }

  try {
    const newDate = new Date(date);
    
    await Attendance.updateOne(
      { course: courseId, student: studentId, date: newDate },
      { status: status },
      { upsert: true }
    );
    
    res.status(200).json({ message: `Attendance set to ${status}` });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


const submitGrades = async (req, res) => {
  const { courseId, records } = req.body;

  try {
    const updatePromises = records.map(async (record) => {
      const student = await Student.findById(record.studentId);
      if (!student) return;

      const gradeIndex = student.grades.findIndex(
        (g) => g.course.toString() === courseId
      );

      if (gradeIndex > -1) {
        student.grades[gradeIndex].grade = record.grade;
      } else {
        student.grades.push({ course: courseId, grade: record.grade });
      }
      return student.save();
    });

    await Promise.all(updatePromises);
    
    res.status(201).json({ message: 'Grades submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ recipient: req.user._id })
      .populate('user', 'name email')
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

module.exports = { 
  getMyProfile, 
  getMyCourses,
  getStudentsByCourse,
  getStudentCountForCourse,
  getAttendanceForCourse,
  submitAttendance,
  uploadAttendance,
  recordAttendanceQuick,
  submitGrades,
  getMyComplaints
};