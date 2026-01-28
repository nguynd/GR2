const pool = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendPasswordResetEmail } = require('../services/emailService');

// Secret key cho JWT (bắt buộc từ .env)
if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET không được cấu hình trong file .env');
}
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '24h';

// Login
const login = async (req, res) => {
    const { username, password } = req.body;

    try {
        // Validate input
        if (!username || !password) {
            return res.status(400).json({ error: 'Email/Username và password là bắt buộc' });
        }

        // Tìm teacher trong database (có thể dùng username hoặc email)
        const result = await pool.query(
            'SELECT * FROM teachers WHERE username = $1 OR email = $1',
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng' });
        }

        const teacher = result.rows[0];

        // So sánh password
        const isPasswordValid = await bcrypt.compare(password, teacher.password);

        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng' });
        }

        // Tạo JWT token
        const token = jwt.sign(
            {
                teacherId: teacher.id,
                username: teacher.username
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        // Trả về token và thông tin teacher (không gửi password)
        res.json({
            token,
            teacher: {
                id: teacher.id,
                username: teacher.username,
                full_name: teacher.full_name,
                email: teacher.email
            }
        });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

// Verify token
const verifyToken = async (req, res) => {
    try {
        // Token đã được verify bởi middleware, lấy từ req.user
        const { teacherId } = req.user;

        // Lấy thông tin teacher
        const result = await pool.query(
            'SELECT id, username, full_name, email FROM teachers WHERE id = $1',
            [teacherId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Giáo viên không tồn tại' });
        }

        res.json({ teacher: result.rows[0] });
    } catch (err) {
        console.error('Verify token error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

// Get profile
const getProfile = async (req, res) => {
    try {
        const { teacherId } = req.user;

        const result = await pool.query(
            'SELECT id, username, full_name, email, created_at FROM teachers WHERE id = $1',
            [teacherId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Giáo viên không tồn tại' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Get profile error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

// Change password (khi đã đăng nhập)
const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const { teacherId } = req.user;

    try {
        // Validate input
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Mật khẩu hiện tại và mật khẩu mới là bắt buộc' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
        }

        // Lấy thông tin teacher
        const result = await pool.query(
            'SELECT * FROM teachers WHERE id = $1',
            [teacherId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Giáo viên không tồn tại' });
        }

        const teacher = result.rows[0];

        // Verify current password
        const isPasswordValid = await bcrypt.compare(currentPassword, teacher.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Mật khẩu hiện tại không đúng' });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await pool.query(
            'UPDATE teachers SET password = $1 WHERE id = $2',
            [hashedPassword, teacherId]
        );

        res.json({ message: 'Đổi mật khẩu thành công' });
    } catch (err) {
        console.error('Change password error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

// Forgot password - Gửi email reset
const forgotPassword = async (req, res) => {
    const { username } = req.body;

    try {
        // Validate input
        if (!username) {
            return res.status(400).json({ error: 'Username hoặc email là bắt buộc' });
        }

        // Tìm teacher (có thể tìm bằng username hoặc email)
        const result = await pool.query(
            'SELECT * FROM teachers WHERE username = $1 OR email = $1',
            [username]
        );

        if (result.rows.length === 0) {
            // Không tiết lộ thông tin user có tồn tại hay không (security)
            return res.json({
                message: 'Nếu tài khoản tồn tại, một email đặt lại mật khẩu đã được gửi'
            });
        }

        const teacher = result.rows[0];

        if (!teacher.email) {
            return res.status(400).json({
                error: 'Tài khoản này không có email. Vui lòng liên hệ quản trị viên.'
            });
        }

        // Tạo reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 3600000); // 1 hour

        // Lưu token vào database
        await pool.query(
            'INSERT INTO password_reset_tokens (teacher_id, token, expires_at) VALUES ($1, $2, $3)',
            [teacher.id, resetToken, expiresAt]
        );

        // Gửi email
        await sendPasswordResetEmail(teacher.email, resetToken, teacher.full_name);

        res.json({
            message: 'Nếu tài khoản tồn tại, một email đặt lại mật khẩu đã được gửi'
        });
    } catch (err) {
        console.error('Forgot password error:', err);
        res.status(500).json({ error: 'Lỗi server khi xử lý yêu cầu' });
    }
};

// Reset password với token
const resetPassword = async (req, res) => {
    const { token, newPassword } = req.body;

    try {
        // Validate input
        if (!token || !newPassword) {
            return res.status(400).json({ error: 'Token và mật khẩu mới là bắt buộc' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
        }

        // Tìm token trong database
        const tokenResult = await pool.query(
            `SELECT * FROM password_reset_tokens 
             WHERE token = $1 AND used = FALSE AND expires_at > NOW()`,
            [token]
        );

        if (tokenResult.rows.length === 0) {
            return res.status(400).json({
                error: 'Token không hợp lệ hoặc đã hết hạn'
            });
        }

        const resetTokenRecord = tokenResult.rows[0];

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await pool.query(
            'UPDATE teachers SET password = $1 WHERE id = $2',
            [hashedPassword, resetTokenRecord.teacher_id]
        );

        // Mark token as used
        await pool.query(
            'UPDATE password_reset_tokens SET used = TRUE WHERE id = $1',
            [resetTokenRecord.id]
        );

        res.json({ message: 'Đặt lại mật khẩu thành công' });
    } catch (err) {
        console.error('Reset password error:', err);
        res.status(500).json({ error: 'Lỗi server' });
    }
};

module.exports = {
    login,
    verifyToken,
    getProfile,
    changePassword,
    forgotPassword,
    resetPassword
};

