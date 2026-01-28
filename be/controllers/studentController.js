const pool = require('../db');
const bcrypt = require('bcryptjs');

// Get classes for a student
const getStudentClasses = async (req, res) => {
  const { student_id } = req.user;

  try {
    console.log('🔍 Getting classes for student_id:', student_id);
    const result = await pool.query(
      `SELECT c.id, c.class_code, c.class_name as name, c.teacher_id,
              t.full_name as teacher_name, ce.enrolled_at
       FROM classes c
       INNER JOIN class_enrollments ce ON ce.class_id = c.id
       LEFT JOIN teachers t ON c.teacher_id = t.id
       WHERE ce.student_id = $1
       ORDER BY ce.enrolled_at DESC`,
      [student_id]
    );

    console.log('✅ Found classes:', result.rows.length);
    console.log('📦 Data:', JSON.stringify(result.rows, null, 2));
    res.json(result.rows);
  } catch (err) {
    console.error('Get student classes error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get student attendance in a specific class
const getStudentAttendanceInClass = async (req, res) => {
  const { classId } = req.params;
  const { student_id } = req.user;

  try {
    // Verify student belongs to this class
    const classCheck = await pool.query(
      'SELECT 1 FROM class_enrollments WHERE student_id = $1 AND class_id = $2',
      [student_id, classId]
    );

    if (classCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Bạn không thuộc lớp học này' });
    }

    // Get all attendance records
    const result = await pool.query(
      `SELECT attendance_date, status
       FROM attendances
       WHERE student_id = $1 AND class_id = $2
       ORDER BY attendance_date DESC`,
      [student_id, classId]
    );

    // Calculate summary
    const totalSessions = result.rows.length;
    const presentCount = result.rows.filter(r => r.status === true).length;
    const absentCount = totalSessions - presentCount;
    const attendanceRate = totalSessions > 0 ? (presentCount / totalSessions * 100).toFixed(2) : 0;

    res.json({
      records: result.rows.map(r => ({
        date: r.attendance_date,
        status: r.status
      })),
      summary: {
        total: totalSessions,
        present: presentCount,
        absent: absentCount,
        rate: parseFloat(attendanceRate)
      }
    });
  } catch (err) {
    console.error('Get student attendance error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get student grades in a specific class
const getStudentGradesInClass = async (req, res) => {
  const { classId } = req.params;
  const { student_id } = req.user;

  try {
    // Verify student belongs to this class
    const classCheck = await pool.query(
      'SELECT 1 FROM class_enrollments WHERE student_id = $1 AND class_id = $2',
      [student_id, classId]
    );

    if (classCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Bạn không thuộc lớp học này' });
    }

    // Get grade config
    const configResult = await pool.query(
      'SELECT midterm_weight, final_weight FROM class_grade_config WHERE class_id = $1',
      [classId]
    );

    const config = configResult.rows[0]
      ? {
        midterm_weight: parseFloat(configResult.rows[0].midterm_weight),
        final_weight: parseFloat(configResult.rows[0].final_weight)
      }
      : { midterm_weight: 40, final_weight: 60 };

    // Get grades and attendance
    const result = await pool.query(
      `SELECT 
        s.id as students_id,
        s.student_id,
        s.name,
        g_mid.score as midterm_score,
        g_bonus.score as bonus_score,
        g_final.score as final_score,
        COUNT(a.status) FILTER (WHERE a.status = FALSE) as absent_count
       FROM students s
       LEFT JOIN grades g_mid ON s.id = g_mid.students_id AND g_mid.class_id = $1 AND g_mid.grade_type = 'midterm'
       LEFT JOIN grades g_bonus ON s.id = g_bonus.students_id AND g_bonus.class_id = $1 AND g_bonus.grade_type = 'bonus'
       LEFT JOIN grades g_final ON s.id = g_final.students_id AND g_final.class_id = $1 AND g_final.grade_type = 'final'
       LEFT JOIN attendances a ON s.student_id = a.student_id AND a.class_id = $1
       WHERE s.student_id = $2
       GROUP BY s.id, s.student_id, s.name, g_mid.score, g_bonus.score, g_final.score`,
      [classId, student_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin sinh viên' });
    }

    const row = result.rows[0];

    // Calculate attendance score
    const absentCount = parseInt(row.absent_count) || 0;
    let attendanceScore = 1;
    if (absentCount === 0) attendanceScore = 1;
    else if (absentCount <= 2) attendanceScore = 0;
    else if (absentCount <= 4) attendanceScore = -1;
    else attendanceScore = -2;

    const midtermScore = parseFloat(row.midterm_score) || 0;
    const bonusScore = parseFloat(row.bonus_score) || 0;
    const finalScore = parseFloat(row.final_score) || null;

    // Calculate process grade
    const tempProcessGrade = midtermScore + attendanceScore + bonusScore;
    let processGrade, adjustedFinalScore, overflow;

    if (tempProcessGrade > 10) {
      processGrade = 10;
      overflow = tempProcessGrade - 10;
      adjustedFinalScore = finalScore !== null ? finalScore + overflow : null;
    } else {
      processGrade = tempProcessGrade;
      overflow = 0;
      adjustedFinalScore = finalScore;
    }

    // Calculate final grade
    const finalGrade = adjustedFinalScore !== null
      ? (processGrade * config.midterm_weight / 100) + (adjustedFinalScore * config.final_weight / 100)
      : null;

    res.json({
      student_id: row.student_id,
      name: row.name,
      grades: {
        midterm: midtermScore,
        bonus: bonusScore,
        final: finalScore,
        attendance: attendanceScore,
        process: processGrade,
        final_grade: finalGrade ? parseFloat(finalGrade.toFixed(2)) : null
      },
      config,
      absent_count: absentCount,
      overflow
    });
  } catch (err) {
    console.error('Get student grades error:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.createStudent = async (req, res) => {
  const { name, student_id, class_id, birth_date } = req.body;

  try {
    // Check if student already exists
    const existingStudent = await pool.query(
      'SELECT id FROM students WHERE student_id = $1',
      [student_id]
    );

    if (existingStudent.rows.length > 0) {
      // Student exists - only add to class_enrollments
      console.log(`Student ${student_id} already exists, adding to class ${class_id}`);

      await pool.query(
        'INSERT INTO class_enrollments (student_id, class_id) VALUES ($1, $2) ON CONFLICT (student_id, class_id) DO NOTHING',
        [student_id, class_id]
      );

      await pool.query(
        'UPDATE classes SET student_count = student_count + 1 WHERE id = $1',
        [class_id]
      );

      return res.status(200).json({
        message: 'Student already exists, added to class',
        student: existingStudent.rows[0],
        enrolled: true
      });
    }

    // Student doesn't exist - create new student with hashed password
    const hashedPassword = await bcrypt.hash(student_id, 10); // Password = student_id

    const result = await pool.query(
      'INSERT INTO students (name, student_id, class_id, birth_date, password) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, student_id, class_id, birth_date, email, created_at',
      [name, student_id, class_id, birth_date, hashedPassword]
    );

    // Add to class_enrollments
    await pool.query(
      'INSERT INTO class_enrollments (student_id, class_id) VALUES ($1, $2) ON CONFLICT (student_id, class_id) DO NOTHING',
      [student_id, class_id]
    );

    // Update student count
    await pool.query(
      'UPDATE classes SET student_count = student_count + 1 WHERE id = $1',
      [class_id]
    );

    console.log(`✅ Created student ${student_id} with default password (hashed)`);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create student error:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.getStudentsByClass = async (req, res) => {
  const classId = req.params.classId;
  try {
    const result = await pool.query(
      `SELECT s.*, ce.enrolled_at
       FROM students s
       INNER JOIN class_enrollments ce ON ce.student_id = s.student_id
       WHERE ce.class_id = $1
       ORDER BY s.student_id`,
      [classId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteStudent = async (req, res) => {
  const studentId = req.params.id;

  try {
    const studentResult = await pool.query(
      'SELECT class_id FROM students WHERE id = $1',
      [studentId]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({ error: "Sinh viên không tồn tại" });
    }

    const classId = studentResult.rows[0].class_id;

    await pool.query(
      'DELETE FROM students WHERE id = $1',
      [studentId]
    );

    await pool.query(
      'UPDATE classes SET student_count = student_count - 1 WHERE id = $1',
      [classId]
    );

    res.json({ message: "Đã xoá sinh viên và cập nhật lớp" });
  } catch (err) {
    console.error("Lỗi khi xoá sinh viên:", err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createStudent: exports.createStudent,
  getStudentsByClass: exports.getStudentsByClass,
  deleteStudent: exports.deleteStudent,
  getStudentClasses,
  getStudentAttendanceInClass,
  getStudentGradesInClass
};
