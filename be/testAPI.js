const pool = require('./db');

async function testAPI() {
    try {
        // Simulating what the API does
        // First, find student by student_id to get their internal ID
        const studentResult = await pool.query(
            'SELECT id FROM students WHERE student_id = $1',
            ['20225822']
        );

        if (studentResult.rows.length === 0) {
            console.log('Student not found');
            process.exit(1);
        }

        const studentId = studentResult.rows[0].id;
        console.log('Student ID (internal):', studentId);

        // Now run the getStudentClasses query
        const result = await pool.query(
            `SELECT c.*, t.full_name as teacher_name
             FROM classes c
             INNER JOIN students s ON s.class_id = c.id
             LEFT JOIN teachers t ON c.teacher_id = t.id
             WHERE s.id = $1`,
            [studentId]
        );

        console.log('\nAPI Response would be:');
        console.log(JSON.stringify(result.rows, null, 2));
        console.log('\nNumber of classes:', result.rows.length);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

testAPI();
