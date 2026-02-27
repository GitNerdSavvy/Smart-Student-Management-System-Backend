const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const { 
  getMyProfile, 
  submitAttendance,
  uploadAttendance,
  getMyCourses,
  getStudentsByCourse,
  getStudentCountForCourse,
  getAttendanceForCourse,
  submitGrades,
  recordAttendanceQuick,
  getMyComplaints
} = require('../controllers/teacherController');
const { protect, authorize } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `attendance-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });

router.use(protect);
router.use(authorize('teacher'));

router.get('/profile', getMyProfile);
router.get('/courses', getMyCourses);
router.get('/courses/:courseId/students', getStudentsByCourse);
router.get('/courses/:courseId/count', getStudentCountForCourse);
router.get('/attendance', getAttendanceForCourse);
router.post('/attendance', submitAttendance);
router.post('/grades', submitGrades);
router.get('/complaints', getMyComplaints);

router.post('/attendance/upload', upload.single('attendanceFile'), uploadAttendance);
router.post('/attendance/record', recordAttendanceQuick);

module.exports = router;