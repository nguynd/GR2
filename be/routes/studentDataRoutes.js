const express = require('express');
const router = express.Router();
const {
    getStudentClasses,
    getStudentAttendanceInClass,
    getStudentGradesInClass
} = require('../controllers/studentController');
const { authenticateStudent } = require('../middleware/authMiddleware');

// All routes are protected and require student authentication
router.get('/classes', authenticateStudent, getStudentClasses);
router.get('/classes/:classId/attendance', authenticateStudent, getStudentAttendanceInClass);
router.get('/classes/:classId/grades', authenticateStudent, getStudentGradesInClass);

module.exports = router;
