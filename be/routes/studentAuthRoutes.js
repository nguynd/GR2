const express = require('express');
const router = express.Router();
const {
    loginStudent,
    verifyStudentToken,
    getStudentProfile,
    changeStudentPassword,
    forgotStudentPassword,
    resetStudentPassword
} = require('../controllers/studentAuthController');
const { authenticateStudent } = require('../middleware/authMiddleware');

// Public routes
router.post('/login', loginStudent);
router.post('/forgot-password', forgotStudentPassword);
router.post('/reset-password', resetStudentPassword);

// Protected routes (cần token)
router.get('/verify', authenticateStudent, verifyStudentToken);
router.get('/profile', authenticateStudent, getStudentProfile);
router.put('/change-password', authenticateStudent, changeStudentPassword);

module.exports = router;
