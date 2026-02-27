const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Course = require('../models/Course');
const Student = require('../models/Student');
const fs = require('fs');
const csv = require('csv-parser');
const mongoose = require('mongoose');

const getDashboardStats = async (req, res) => {
  try {
    const studentCount = await User.countDocuments({ role: 'student' });
    const teacherCount = await User.countDocuments({ role: 'teacher' });
    const courseCount = await Course.countDocuments({});

    res.json({
      studentCount,
      teacherCount,
      courseCount,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const createStudent = async (req, res) => {
  const { name, email, password, studentId, department, year } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const studentIdExists = await Student.findOne({ studentId });
    if (studentIdExists) {
      return res.status(400).json({ message: 'Student ID already exists' });
    }

    const newUser = new User({
      name,
      email,
      password,
      role: 'student',
    });
    const savedUser = await newUser.save();

    const newStudent = new Student({
      user: savedUser._id,
      studentId,
      department,
      year,
    });
    await newStudent.save();

    res.status(201).json({
      _id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email,
      role: savedUser.role,
      createdAt: savedUser.createdAt,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const bulkCreateStudents = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded.' });
  }

  const filePath = req.file.path;
  const results = [];
  const errors = [];
  let processedCount = 0;

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      fs.unlinkSync(filePath);

      for (const row of results) {
        if (!row.email || !row.password || !row.studentId) {
          errors.push(`Skipped row: Missing email, password, or studentId`);
          continue;
        }

        try {
          const userExists = await User.findOne({ email: row.email });
          if (userExists) {
            errors.push(`Skipped row: Email ${row.email} already exists.`);
            continue;
          }

          const studentIdExists = await Student.findOne({ studentId: row.studentId });
          if (studentIdExists) {
            errors.push(`Skipped row: Student ID ${row.studentId} already exists.`);
            continue;
          }

          const newUser = new User({
            name: row.name,
            email: row.email,
            password: row.password,
            role: 'student',
          });
          const savedUser = await newUser.save();

          const newStudent = new Student({
            user: savedUser._id,
            studentId: row.studentId,
            department: row.department || 'General',
            year: parseInt(row.year) || 1,
          });
          await newStudent.save();
          processedCount++;

        } catch (error) {
          errors.push(`Error processing ${row.email}: ${error.message}`);
        }
      }

      res.status(201).json({
        message: `${processedCount} students imported successfully.`,
        errors: errors,
        processedCount: processedCount,
      });
    });
};

const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getAllStudentProfiles = async (req, res) => {
  try {
    const students = await Student.find({})
      .populate('user', 'name email');
    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const enrollStudents = async (req, res) => {
  const { studentIds, courseId } = req.body;

  try {
    const course = await Course.findById(new mongoose.Types.ObjectId(courseId));
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const newStudentObjectIds = studentIds.map(id => new mongoose.Types.ObjectId(id));
    
    const currentStudentIds = course.students.map(id => id.toString());
    const studentsToEnroll = newStudentObjectIds.filter(
        id => !currentStudentIds.includes(id.toString())
    );

    course.students.push(...studentsToEnroll);
    await course.save();

    res.status(200).json({ message: `${studentsToEnroll.length} students enrolled.` });

  } catch (error) {
    if (error.name === 'CastError') {
        return res.status(400).json({ message: 'Course ID format is invalid.' });
    }
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateStudent = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const { name, email } = req.body;
    user.name = name || user.name;
    user.email = email || user.email;
    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      createdAt: updatedUser.createdAt,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    await Student.deleteOne({ user: user._id });
    
    await user.deleteOne(); 
    res.json({ message: 'Student and User removed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const createTeacher = async (req, res) => {
  const { name, email, password, teacherId, department, title } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const teacherIdExists = await Teacher.findOne({ teacherId });
    if (teacherIdExists) {
      return res.status(400).json({ message: 'Teacher ID already exists' });
    }

    const newUser = new User({
      name,
      email,
      password,
      role: 'teacher',
    });
    const savedUser = await newUser.save();

    const newTeacher = new Teacher({
      user: savedUser._id,
      teacherId,
      department,
      title,
    });
    await newTeacher.save();

    res.status(201).json({
      _id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email,
      role: savedUser.role,
      createdAt: savedUser.createdAt,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find({})
      .populate('user', 'name email'); 
    
    const validTeachers = teachers.filter(t => t.user); 

    const processedTeachers = validTeachers.map(t => ({
        ...t.toObject(),
        _id: t.user._id, 
        name: t.user.name,
        email: t.user.email,
        teacherProfileId: t._id, 
        role: t.user.role,
    }));
    
    res.json(processedTeachers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateTeacher = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const { name, email } = req.body;
    user.name = name || user.name;
    user.email = email || user.email;
    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      createdAt: updatedUser.createdAt,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteTeacher = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    await Teacher.deleteOne({ user: user._id });

    await user.deleteOne();
    res.json({ message: 'Teacher and User removed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find({})
      .populate({
        path: 'teacher',
        select: 'user',
        populate: {
          path: 'user',
          select: 'name'
        }
      });
    
    const validCourses = courses.filter(c => c.teacher && c.teacher.user);

    res.json(validCourses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const createCourse = async (req, res) => {
  const { courseCode, courseName, department, teacherId } = req.body;
  try {
    const courseExists = await Course.findOne({ courseCode });
    if (courseExists) {
      return res.status(400).json({ message: 'Course code already exists' });
    }

    const teacherProfile = await Teacher.findOne({ user: teacherId });
    
    if (!teacherProfile) {
        return res.status(404).json({ message: 'Selected teacher profile not found' });
    }

    const course = new Course({
      courseCode,
      courseName,
      department,
      teacher: teacherProfile._id
    });
    
    const createdCourse = await course.save();
    res.status(201).json(createdCourse);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateCourse = async (req, res) => {
  const { courseName, department, teacherId } = req.body;
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const teacherProfile = await Teacher.findOne({ user: teacherId });
    if (!teacherProfile) {
        return res.status(404).json({ message: 'Selected teacher profile not found' });
    }

    course.courseName = courseName || course.courseName;
    course.department = department || course.department;
    course.teacher = teacherProfile._id;
    
    const updatedCourse = await course.save();
    res.json(updatedCourse);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    await course.deleteOne();
    res.json({ message: 'Course removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { 
  getDashboardStats,
  getAllStudents, 
  createStudent,
  bulkCreateStudents,
  updateStudent,
  deleteStudent,
  createTeacher,
  getAllTeachers,
  updateTeacher,
  deleteTeacher,
  getAllCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getAllStudentProfiles,
  enrollStudents
};