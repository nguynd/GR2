const pool = require('../db');
const bcrypt = require('bcryptjs');

async function createDefaultPasswords() {
    try {
        console.log('Creating default passwords for students...');

        // Lấy tất cả students chưa có password
        const result = await pool.query(
            'SELECT id, student_id FROM students WHERE password IS NULL'
        );

        if (result.rows.length === 0) {
            console.log('All students already have passwords.');
            process.exit(0);
        }

        console.log(`Found ${result.rows.length} students without password`);

        // Tạo password cho từng student (password = student_id)
        for (const student of result.rows) {
            const hashedPassword = await bcrypt.hash(student.student_id, 10);

            await pool.query(
                'UPDATE students SET password = $1 WHERE id = $2',
                [hashedPassword, student.id]
            );

            console.log(`✅ Created password for student: ${student.student_id}`);
        }

        console.log(`\n✅ Successfully created passwords for ${result.rows.length} students`);
        console.log('Default password = student_id for each student');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating passwords:', error);
        process.exit(1);
    }
}

createDefaultPasswords();
