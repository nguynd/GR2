const pool = require('./db');

async function syncEnrollments() {
    try {
        console.log('=== Finding students without enrollments ===\n');

        // Find students with class_id but not in class_enrollments
        const missing = await pool.query(`
            SELECT s.id, s.student_id, s.name, s.class_id, c.class_name
            FROM students s
            LEFT JOIN class_enrollments ce 
                ON ce.student_id = s.student_id AND ce.class_id = s.class_id
            LEFT JOIN classes c ON c.id = s.class_id
            WHERE s.class_id IS NOT NULL 
              AND ce.id IS NULL
            ORDER BY s.student_id
        `);

        console.log(`Found ${missing.rowCount} students missing enrollments:\n`);

        if (missing.rowCount === 0) {
            console.log('✅ All students are already enrolled!');
            process.exit(0);
        }

        // Display missing students
        missing.rows.forEach(s => {
            console.log(`  - ${s.student_id} (${s.name}) → Class ${s.class_id} (${s.class_name})`);
        });

        console.log('\n=== Inserting missing enrollments ===\n');

        // Insert missing enrollments
        for (const student of missing.rows) {
            await pool.query(
                `INSERT INTO class_enrollments (student_id, class_id) 
                 VALUES ($1, $2) 
                 ON CONFLICT (student_id, class_id) DO NOTHING`,
                [student.student_id, student.class_id]
            );
            console.log(`✅ Enrolled ${student.student_id} into class ${student.class_id}`);
        }

        console.log(`\n✅ Successfully enrolled ${missing.rowCount} students!`);

        // Verify
        console.log('\n=== Verification ===');
        const verify = await pool.query(`
            SELECT s.student_id, COUNT(ce.id) as enrollment_count
            FROM students s
            LEFT JOIN class_enrollments ce ON ce.student_id = s.student_id
            WHERE s.class_id IS NOT NULL
            GROUP BY s.student_id
            HAVING COUNT(ce.id) = 0
        `);

        if (verify.rowCount === 0) {
            console.log('✅ All students now have enrollments!');
        } else {
            console.log(`⚠️ Still ${verify.rowCount} students without enrollments`);
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

syncEnrollments();
