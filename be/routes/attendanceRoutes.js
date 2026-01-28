const express = require('express');
const router = express.Router();
const {
  markAttendance,
  getAttendanceByClass,
  initAttendanceByClass,
  getAttendanceDatesByClass,
  getAbsentDatesByStudent,
  restoreAttendance
} = require('../controllers/attendanceController');
const { authorizeClassAccess } = require('../middleware/authMiddleware');

// Tất cả routes cần kiểm tra quyền truy cập class

// Ghi điểm danh cho 1 sinh viên
router.post('/', authorizeClassAccess, markAttendance);

// Lấy ds ngày điểm danh
router.get('/dates/:classId', authorizeClassAccess, getAttendanceDatesByClass);

// Khôi phục buổi vắng
router.put('/restore', authorizeClassAccess, restoreAttendance);

// Lấy danh sách điểm danh theo lớp và ngày
router.get('/:classId', authorizeClassAccess, getAttendanceByClass);

// Khởi tạo điểm danh cho cả lớp hôm nay
router.post('/init/:classId', authorizeClassAccess, initAttendanceByClass);

// Lấy danh sách ngày vắng
router.get('/absent-dates/:classId/:studentId', authorizeClassAccess, getAbsentDatesByStudent);


module.exports = router;
