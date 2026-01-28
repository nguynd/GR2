const nodemailer = require('nodemailer');
require('dotenv').config();

// Tạo transporter với cấu hình SMTP
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: process.env.SMTP_PORT || 587,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });
};

// Gửi email reset password
const sendPasswordResetEmail = async (email, token, teacherName) => {
    try {
        const transporter = createTransporter();
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;

        const mailOptions = {
            from: process.env.FROM_EMAIL || process.env.SMTP_USER,
            to: email,
            subject: 'Yêu cầu đặt lại mật khẩu - Hệ thống điểm danh',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            line-height: 1.6;
                            color: #333;
                        }
                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            padding: 20px;
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            padding: 30px;
                            text-align: center;
                            border-radius: 10px 10px 0 0;
                        }
                        .content {
                            background: #f9f9f9;
                            padding: 30px;
                            border-radius: 0 0 10px 10px;
                        }
                        .button {
                            display: inline-block;
                            padding: 12px 30px;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            text-decoration: none;
                            border-radius: 5px;
                            margin: 20px 0;
                        }
                        .footer {
                            margin-top: 20px;
                            text-align: center;
                            color: #666;
                            font-size: 12px;
                        }
                        .warning {
                            background: #fff3cd;
                            border-left: 4px solid #ffc107;
                            padding: 10px;
                            margin: 20px 0;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Đặt lại mật khẩu</h1>
                        </div>
                        <div class="content">
                            <p>Xin chào <strong>${teacherName}</strong>,</p>
                            <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn trong hệ thống điểm danh.</p>
                            <p>Vui lòng nhấn vào nút bên dưới để đặt lại mật khẩu:</p>
                            <div style="text-align: center;">
                                <a href="${resetUrl}" class="button">Đặt lại mật khẩu</a>
                            </div>
                            <p>Hoặc copy link sau vào trình duyệt:</p>
                            <p style="background: #fff; padding: 10px; border: 1px solid #ddd; word-break: break-all;">
                                ${resetUrl}
                            </p>
                            <div class="warning">
                                <strong>⚠️ Lưu ý:</strong>
                                <ul>
                                    <li>Link này chỉ có hiệu lực trong <strong>1 giờ</strong></li>
                                    <li>Link chỉ có thể sử dụng <strong>một lần</strong></li>
                                    <li>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này</li>
                                </ul>
                            </div>
                        </div>
                        <div class="footer">
                            <p>Email này được gửi tự động, vui lòng không trả lời.</p>
                            <p>&copy; 2025 Hệ thống điểm danh. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Không thể gửi email. Vui lòng thử lại sau.');
    }
};

module.exports = {
    sendPasswordResetEmail
};
