const pool = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendPasswordResetEmail } = require('../services/emailService');

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET không được cấu hình trong file .env');
}
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '24h';

// Student Login
const loginStudent = async (req, res) => {
    const { student_id, password } = req.body;

    try {
        // Validate input
        if (!student_id || !password) {
            return res.status(400).json({ error: 'Mã sinh viên và mật khẩu là bắt buộc' });
        }

        // Tìm student trong database
        const result = await pool.query(
            'SELECT * FROM students WHERE student_id = $1',
            [student_id]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Mã sinh viên hoặc mật khẩu không đúng' });
        }

        const student = result.rows[0];

        // Check if student has password
        if (!student.password) {
            return res.status(401).json({ error: 'Tài khoản chưa được kích hoạt. Vui lòng liên hệ quản trị viên.' });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, student.password);

        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Mã sinh viên hoặc mật khẩu không đúng' });
        }

        // Tạo JWT token
        const token = jwt.sign(
            {
                studentId: student.id,
                student_id: student.student_id,
                role: 'student'
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        // Trả về token và thông tin student (không gửi password)
        res.json({
            token,
            student: {
                id: student.id,
                student_id: student.student_id,
                name: student.name,
                email: student.email,
                role: 'student'
            }
        });

    } catch (err) {
        console.error('Student login error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

// Verify student token
const verifyStudentToken = async (req, res) => {
    try {
        const { studentId } = req.user;

        const result = await pool.query(
            'SELECT id, student_id, name, email FROM students WHERE id = $1',
            [studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Sinh viên không tồn tại' });
        }

        res.json({
            student: {
                ...result.rows[0],
                role: 'student'
            }
        });
    } catch (err) {
        console.error('Verify student token error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

// Get student profile
const getStudentProfile = async (req, res) => {
    try {
        const { studentId } = req.user;

        const result = await pool.query(
            'SELECT id, student_id, name, email, birth_date, class_id, created_at FROM students WHERE id = $1',
            [studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Sinh viên không tồn tại' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Get student profile error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

// Change student password
const changeStudentPassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const { studentId } = req.user;

    try {
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Mật khẩu hiện tại và mật khẩu mới là bắt buộc' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
        }

        const result = await pool.query(
            'SELECT * FROM students WHERE id = $1',
            [studentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Sinh viên không tồn tại' });
        }

        const student = result.rows[0];

        // Verify current password
        const isPasswordValid = await bcrypt.compare(currentPassword, student.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Mật khẩu hiện tại không đúng' });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await pool.query(
            'UPDATE students SET password = $1 WHERE id = $2',
            [hashedPassword, studentId]
        );

        res.json({ message: 'Đổi mật khẩu thành công' });
    } catch (err) {
        console.error('Change student password error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

// Forgot student password
const forgotStudentPassword = async (req, res) => {
    const { student_id } = req.body;

    try {
        if (!student_id) {
            return res.status(400).json({ error: 'Mã sinh viên là bắt buộc' });
        }

        const result = await pool.query(
            'SELECT * FROM students WHERE student_id = $1',
            [student_id]
        );

        if (result.rows.length === 0) {
            return res.json({
                message: 'Nếu tài khoản tồn tại, một email đặt lại mật khẩu đã được gửi'
            });
        }

        const student = result.rows[0];

        if (!student.email) {
            return res.status(400).json({
                error: 'Tài khoản này không có email. Vui lòng liên hệ quản trị viên.'
            });
        }

        // Tạo reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 3600000); // 1 hour

        // Lưu token vào database (reuse password_reset_tokens table, add student_id column or create new table)
        // For simplicity, we'll use the same table but check if teacher_id is null
        await pool.query(
            'INSERT INTO password_reset_tokens (teacher_id, token, expires_at) VALUES (NULL, $1, $2)',
            [resetToken, expiresAt]
        );

        // Store student_id in a separate way or modify table to include student_id
        // For now, let's create a simple mapping by storing in the token itself

        // Better approach: modify the table to support both teachers and students
        // But for quick implementation, we'll store student_id as negative teacher_id
        await pool.query(
            'DELETE FROM password_reset_tokens WHERE token = $1',
            [resetToken]
        );

        await pool.query(
            'INSERT INTO password_reset_tokens (teacher_id, token, expires_at) VALUES ($1, $2, $3)',
            [-student.id, resetToken, expiresAt] // Negative ID to indicate student
        );

        // Send email
        await sendPasswordResetEmail(student.email, resetToken, student.name);

        res.json({
            message: 'Nếu tài khoản tồn tại, một email đặt lại mật khẩu đã được gửi'
        });
    } catch (err) {
        console.error('Forgot student password error:', err);
        res.status(500).json({ error: 'Lỗi server khi xử lý yêu cầu' });
    }
};

// Reset student password
const resetStudentPassword = async (req, res) => {
    const { token, newPassword } = req.body;

    try {
        if (!token || !newPassword) {
            return res.status(400).json({ error: 'Token và mật khẩu mới là bắt buộc' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
        }

        // Find token
        const tokenResult = await pool.query(
            `SELECT * FROM password_reset_tokens 
             WHERE token = $1 AND used = FALSE AND expires_at > NOW() AND teacher_id < 0`,
            [token]
        );

        if (tokenResult.rows.length === 0) {
            return res.status(400).json({
                error: 'Token không hợp lệ hoặc đã hết hạn'
            });
        }

        const resetTokenRecord = tokenResult.rows[0];
        const studentId = -resetTokenRecord.teacher_id; // Convert back to positive

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await pool.query(
            'UPDATE students SET password = $1 WHERE id = $2',
            [hashedPassword, studentId]
        );

        // Mark token as used
        await pool.query(
            'UPDATE password_reset_tokens SET used = TRUE WHERE id = $1',
            [resetTokenRecord.id]
        );

        res.json({ message: 'Đặt lại mật khẩu thành công' });
    } catch (err) {
        console.error('Reset student password error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

module.exports = {
    loginStudent,
    verifyStudentToken,
    getStudentProfile,
    changeStudentPassword,
    forgotStudentPassword,
    resetStudentPassword
};
