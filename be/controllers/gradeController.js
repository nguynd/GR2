const pool = require('../db');

// Tạo hoặc cập nhật điểm
const createGrade = async (req, res) => {
  const { students_id, class_id, grade_type, score } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO grades (students_id, class_id, grade_type, score)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (students_id, class_id, grade_type)
       DO UPDATE SET score = EXCLUDED.score, updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [students_id, class_id, grade_type, score]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error in createGrade:", err);
    res.status(500).json({ error: err.message });
  }
};

// Cập nhật điểm
const updateGrade = async (req, res) => {
  const { id } = req.params;
  const { score } = req.body;

  try {
    const result = await pool.query(
      `UPDATE grades SET score = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 RETURNING *`,
      [score, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Không tìm thấy điểm" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error in updateGrade:", err);
    res.status(500).json({ error: err.message });
  }
};

// Xóa điểm
const deleteGrade = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM grades WHERE id = $1', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Không tìm thấy điểm" });
    }

    res.json({ message: "Đã xóa điểm thành công" });
  } catch (err) {
    console.error("Error in deleteGrade:", err);
    res.status(500).json({ error: err.message });
  }
};

// Tính điểm chuyên cần dựa trên số buổi vắng
const calculateAttendanceScore = (absentCount) => {
  if (absentCount === 0) return 1;
  if (absentCount <= 2) return 0;
  if (absentCount <= 4) return -1;
  return -2;
};

// Lấy tất cả điểm của lớp (bao gồm điểm chuyên cần và điểm tổng kết)
const getGradesByClass = async (req, res) => {
  const { classId } = req.params;

  try {
    // Lấy cấu hình trọng số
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

    // Lấy điểm và thông tin điểm danh
    const result = await pool.query(
      `SELECT 
        s.id as students_id,
        s.student_id,
        s.name,
        g_mid.score as midterm_score,
        g_bonus.score as bonus_score,
        g_final.score as final_score,
        COUNT(a.status) FILTER (WHERE a.status = TRUE) as present_count,
        COUNT(a.status) as total_sessions,
        (COUNT(a.status) FILTER (WHERE a.status = TRUE) - COUNT(a.status)) * -1 as absent_count
       FROM students s
       INNER JOIN class_enrollments ce ON ce.student_id = s.student_id
       LEFT JOIN grades g_mid ON s.id = g_mid.students_id AND g_mid.class_id = $1 AND g_mid.grade_type = 'midterm'
       LEFT JOIN grades g_bonus ON s.id = g_bonus.students_id AND g_bonus.class_id = $1 AND g_bonus.grade_type = 'bonus'
       LEFT JOIN grades g_final ON s.id = g_final.students_id AND g_final.class_id = $1 AND g_final.grade_type = 'final'
       LEFT JOIN attendances a ON s.student_id = a.student_id AND a.class_id = $1
       WHERE ce.class_id = $1
       GROUP BY s.id, s.student_id, s.name, g_mid.score, g_bonus.score, g_final.score
       ORDER BY s.student_id`,
      [classId]
    );

    // Tính toán điểm chuyên cần và điểm tổng kết với overflow logic
    const gradesWithCalculations = result.rows.map(row => {
      const attendanceScore = calculateAttendanceScore(parseInt(row.absent_count) || 0);
      const midtermScore = parseFloat(row.midterm_score) || 0;
      const bonusScore = parseFloat(row.bonus_score) || 0;
      const finalScore = parseFloat(row.final_score) || null;

      // Tính điểm QT tạm thời
      const tempProcessGrade = midtermScore + attendanceScore + bonusScore;

      // Xử lý overflow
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

      // Tính điểm TK với CK đã điều chỉnh
      const finalGrade = adjustedFinalScore !== null
        ? (processGrade * config.midterm_weight / 100) + (adjustedFinalScore * config.final_weight / 100)
        : null;

      console.log(`Student ${row.student_id}:`, {
        midterm: midtermScore,
        bonus: bonusScore,
        attendance: attendanceScore,
        tempProcess: tempProcessGrade,
        process: processGrade,
        overflow: overflow,
        final_score: finalScore,
        adjusted_final: adjustedFinalScore,
        final_grade: finalGrade,
        config: config
      });

      return {
        students_id: row.students_id,
        student_id: row.student_id,
        name: row.name,
        midterm_score: midtermScore,
        bonus_score: bonusScore,
        final_score: finalScore,
        attendance_score: attendanceScore,
        absent_count: parseInt(row.absent_count) || 0,
        process_grade: processGrade,
        overflow: overflow,
        adjusted_final_score: adjustedFinalScore,
        final_grade: finalGrade ? parseFloat(finalGrade.toFixed(2)) : null,
        config
      };
    });

    res.json(gradesWithCalculations);
  } catch (err) {
    console.error("Error in getGradesByClass:", err);
    res.status(500).json({ error: err.message });
  }
};

// Lấy điểm của một sinh viên
const getGradesByStudent = async (req, res) => {
  const { classId, studentId } = req.params;

  try {
    // Lấy cấu hình trọng số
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

    // Lấy thông tin sinh viên và điểm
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
       WHERE s.id = $2 AND s.class_id = $1
       GROUP BY s.id, s.student_id, s.name, g_mid.score, g_bonus.score, g_final.score`,
      [classId, studentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Không tìm thấy sinh viên" });
    }

    const row = result.rows[0];
    const attendanceScore = calculateAttendanceScore(parseInt(row.absent_count) || 0);
    const midtermScore = parseFloat(row.midterm_score) || 0;
    const bonusScore = parseFloat(row.bonus_score) || 0;
    const finalScore = parseFloat(row.final_score) || null;

    // Tính điểm QT tạm thời
    const tempProcessGrade = midtermScore + attendanceScore + bonusScore;

    // Xử lý overflow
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

    // Tính điểm TK với CK đã điều chỉnh
    const finalGrade = adjustedFinalScore !== null
      ? (processGrade * config.midterm_weight / 100) + (adjustedFinalScore * config.final_weight / 100)
      : null;

    res.json({
      students_id: row.students_id,
      student_id: row.student_id,
      name: row.name,
      midterm_score: midtermScore,
      bonus_score: bonusScore,
      final_score: finalScore,
      attendance_score: attendanceScore,
      absent_count: parseInt(row.absent_count) || 0,
      process_grade: processGrade,
      overflow: overflow,
      adjusted_final_score: adjustedFinalScore,
      final_grade: finalGrade ? parseFloat(finalGrade.toFixed(2)) : null,
      config
    });
  } catch (err) {
    console.error("Error in getGradesByStudent:", err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createGrade,
  updateGrade,
  deleteGrade,
  getGradesByClass,
  getGradesByStudent
};
