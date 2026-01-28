const pool = require('./db');

async function diagnose() {
    try {
        console.log('=== Checking student 20225822 ===\n');

        // Check student table
        const student = await pool.query(
            'SELECT * FROM students WHERE student_id = $1',
            ['20225822']
        );
        console.log('Student records:', student.rowCount);
        console.log(student.rows);

        // Check enrollments
        const enrollments = await pool.query(
            'SELECT * FROM class_enrollments WHERE student_id = $1',
            ['20225822']
        );
        console.log('\nEnrollment records:', enrollments.rowCount);
        enrollments.rows.forEach(e => {
            console.log(`  - Class ${e.class_id}, enrolled at ${e.enrolled_at}`);
        });

        // Check grades query (the problematic one)
        const grades = await pool.query(
            `SELECT 
                s.id as students_id,
                s.student_id,
                s.name,
                g_mid.score as midterm_score,
                g_bonus.score as bonus_score,
                g_final.score as final_score
             FROM students s
             INNER JOIN class_enrollments ce ON ce.student_id = s.student_id
             LEFT JOIN grades g_mid ON s.id = g_mid.students_id AND g_mid.class_id = $1 AND g_mid.grade_type = 'midterm'
             LEFT JOIN grades g_bonus ON s.id = g_bonus.students_id AND g_bonus.class_id = $1 AND g_bonus.grade_type = 'bonus'
             LEFT JOIN grades g_final ON s.id = g_final.students_id AND g_final.class_id = $1 AND g_final.grade_type = 'final'
             WHERE ce.class_id = $1 AND s.student_id = $2`,
            [1, '20225822']
        );
        console.log('\nGrades query result:', grades.rowCount, 'rows');
        console.log(grades.rows);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

diagnose();
