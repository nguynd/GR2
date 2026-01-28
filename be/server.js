const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const studentAuthRoutes = require('./routes/studentAuthRoutes');
const studentDataRoutes = require('./routes/studentDataRoutes');
const classRoutes = require('./routes/classRoutes');
const studentRoutes = require('./routes/studentRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const gradeRoutes = require('./routes/gradeRoutes');
const { authenticateToken } = require('./middleware/authMiddleware');

const app = express();
app.use(cors());
app.use(express.json());

// Public routes (không cần authentication)
app.use('/api/auth', authRoutes);
app.use('/api/student-auth', studentAuthRoutes);

// Student data routes (cần student authentication)
app.use('/api/student-data', studentDataRoutes);

// Protected routes for teachers (cần authentication)
app.use('/api/classes', authenticateToken, classRoutes);
app.use('/api/students', authenticateToken, studentRoutes);
app.use('/api/attendances', authenticateToken, attendanceRoutes);
app.use('/api/grades', authenticateToken, gradeRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
