const pool = require('../db');

// Lấy cấu hình trọng số của lớp
const getGradeConfig = async (req, res) => {
    const { classId } = req.params;

    try {
        const result = await pool.query(
            'SELECT * FROM class_grade_config WHERE class_id = $1',
            [classId]
        );

        if (result.rows.length === 0) {
            // Nếu chưa có cấu hình, tạo mặc định
            const defaultConfig = await pool.query(
                `INSERT INTO class_grade_config (class_id, midterm_weight, final_weight)
         VALUES ($1, 40.00, 60.00)
         RETURNING *`,
                [classId]
            );
            return res.json(defaultConfig.rows[0]);
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error("Error in getGradeConfig:", err);
        res.status(500).json({ error: err.message });
    }
};

// Cập nhật cấu hình trọng số
const updateGradeConfig = async (req, res) => {
    const { classId } = req.params;
    const { midterm_weight, final_weight } = req.body;

    // Validate tổng = 100
    if (parseFloat(midterm_weight) + parseFloat(final_weight) !== 100) {
        return res.status(400).json({
            error: "Tổng trọng số phải bằng 100%",
            detail: `Hiện tại: ${midterm_weight}% + ${final_weight}% = ${parseFloat(midterm_weight) + parseFloat(final_weight)}%`
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO class_grade_config (class_id, midterm_weight, final_weight)
       VALUES ($1, $2, $3)
       ON CONFLICT (class_id)
       DO UPDATE SET 
         midterm_weight = EXCLUDED.midterm_weight,
         final_weight = EXCLUDED.final_weight,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
            [classId, midterm_weight, final_weight]
        );

        res.json(result.rows[0]);
    } catch (err) {
        console.error("Error in updateGradeConfig:", err);
        res.status(500).json({ error: err.message });
    }
};

// Tạo cấu hình mặc định cho lớp mới
const createDefaultConfig = async (req, res) => {
    const { classId } = req.params;

    try {
        const result = await pool.query(
            `INSERT INTO class_grade_config (class_id, midterm_weight, final_weight)
       VALUES ($1, 40.00, 60.00)
       ON CONFLICT (class_id) DO NOTHING
       RETURNING *`,
            [classId]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({ error: "Cấu hình đã tồn tại" });
        }

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("Error in createDefaultConfig:", err);
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    getGradeConfig,
    updateGradeConfig,
    createDefaultConfig
};
