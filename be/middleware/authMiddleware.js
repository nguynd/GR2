const jwt = require('jsonwebtoken');
const pool = require('../db');

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET không được cấu hình trong file .env');
}
const JWT_SECRET = process.env.JWT_SECRET;

// Middleware xác thực token
const authenticateToken = (req, res, next) => {
    // Lấy token từ header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

    if (!token) {
        return res.status(401).json({ error: 'Token không được cung cấp' });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // {teacherId, username, iat, exp}
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token đã hết hạn' });
        }
        return res.status(403).json({ error: 'Token không hợp lệ' });
    }
};

// Middleware xác thực token cho student
const authenticateStudent = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token không được cung cấp' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        // Check if token is for student
        if (decoded.role !== 'student') {
            return res.status(403).json({ error: 'Không có quyền truy cập' });
        }

        req.user = decoded; // {studentId, student_id, role, iat, exp}
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token đã hết hạn' });
        }
        return res.status(403).json({ error: 'Token không hợp lệ' });
    }
};

// Middleware kiểm tra quyền truy cập class
const authorizeClassAccess = async (req, res, next) => {
    try {
        // Check classId from params OR body
        const classId = req.params.classId || req.params.id || req.body.class_id;
        const { teacherId } = req.user;

        if (!classId) {
            return res.status(400).json({ error: 'Class ID không được cung cấp' });
        }

        // Kiểm tra xem class có thuộc về teacher này không
        const result = await pool.query(
            'SELECT teacher_id FROM classes WHERE id = $1',
            [classId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Lớp học không tồn tại' });
        }

        const classTeacherId = result.rows[0].teacher_id;

        // Cho phép nếu class chưa được assign (teacher_id = null) HOẶC thuộc về teacher này
        if (classTeacherId !== null && classTeacherId !== teacherId) {
            return res.status(403).json({ error: 'Bạn không có quyền truy cập lớp học này' });
        }

        next();
    } catch (err) {
        console.error('Authorize class access error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

module.exports = {
    authenticateToken,
    authenticateStudent,
    authorizeClassAccess
};
