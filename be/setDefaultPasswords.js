const pool = require('./db');
const bcrypt = require('bcryptjs');

async function setDefaultPasswords() {
    try {
        console.log('=== Finding students without passwords ===\n');

        // Find students with NULL password
        const studentsWithoutPassword = await pool.query(
            'SELECT id, student_id, name FROM students WHERE password IS NULL'
        );

        console.log(`Found ${studentsWithoutPassword.rowCount} students without passwords:\n`);

        if (studentsWithoutPassword.rowCount === 0) {
            console.log('✅ All students already have passwords!');
            process.exit(0);
        }

        // Display students
        studentsWithoutPassword.rows.forEach(s => {
            console.log(`  - ${s.student_id} (${s.name})`);
        });

        console.log('\n=== Setting default passwords ===\n');

        // Set password for each student
        for (const student of studentsWithoutPassword.rows) {
            const hashedPassword = await bcrypt.hash(student.student_id, 10);

            await pool.query(
                'UPDATE students SET password = $1 WHERE id = $2',
                [hashedPassword, student.id]
            );

            console.log(`✅ Set password for ${student.student_id}`);
        }

        console.log(`\n✅ Successfully set passwords for ${studentsWithoutPassword.rowCount} students!`);
        console.log('Default password = student_id (hashed with bcrypt)');

        // Verify
        const verify = await pool.query(
            'SELECT COUNT(*) FROM students WHERE password IS NULL'
        );

        console.log(`\n=== Verification ===`);
        console.log(`Students without password: ${verify.rows[0].count}`);

        if (verify.rows[0].count === '0') {
            console.log('✅ All students now have passwords!');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

setDefaultPasswords();
