const pool = require('./db');

async function checkAllStudents() {
    try {
        const result = await pool.query(`
            SELECT s.student_id, s.name, s.class_id, c.class_name, s.password IS NOT NULL as has_password
            FROM students s
            LEFT JOIN classes c ON s.class_id = c.id
            ORDER BY s.student_id
            LIMIT 20
        `);

        console.log('=== All Students ===\n');
        result.rows.forEach(student => {
            console.log(`${student.student_id} - ${student.name}`);
            console.log(`  Class: ${student.class_name || 'None'} (ID: ${student.class_id || 'NULL'})`);
            console.log(`  Has password: ${student.has_password ? 'YES' : 'NO'}`);
            console.log('');
        });

        console.log(`\nTotal: ${result.rows.length} students`);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

checkAllStudents();
