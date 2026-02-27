const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer'); 
const { 
  getDashboardStats,
  getAllStudents, 
  createStudent,
  bulkCreateStudents,
  deleteStudent,
  updateStudent,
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
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `student-import-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/student-profiles', getAllStudentProfiles);

router.route('/students')
  .get(getAllStudents)
  .post(createStudent);

router.post('/students/bulk', upload.single('studentsFile'), bulkCreateStudents);

router.route('/students/:id')
  .delete(deleteStudent)
  .put(updateStudent);

router.route('/teachers')
  .get(getAllTeachers)
  .post(createTeacher);

router.route('/teachers/:id')
  .put(updateTeacher)
  .delete(deleteTeacher);

router.route('/courses')
  .get(getAllCourses)
  .post(createCourse);

// CRITICAL FIX: Simplified POST route to read ID from body
router.route('/courses/enroll') 
  .post(enrollStudents);

router.route('/courses/:id')
  .put(updateCourse)
  .delete(deleteCourse);

module.exports = router;