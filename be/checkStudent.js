const pool = require('./db');

async function checkStudent() {
    try {
        // Check student info
        console.log('=== Checking Student 20225822 ===\n');

        const studentResult = await pool.query(
            'SELECT * FROM students WHERE student_id = $1',
            ['20225822']
        );

        if (studentResult.rows.length === 0) {
            console.log('❌ Student 20225822 NOT FOUND in database\n');
            console.log('Checking all students:');
            const allStudents = await pool.query('SELECT student_id, name FROM students LIMIT 10');
            allStudents.rows.forEach(s => {
                console.log(`  - ${s.student_id}: ${s.name}`);
            });
        } else {
            const student = studentResult.rows[0];
            console.log('✅ Student found:');
            console.log(JSON.stringify(student, null, 2));

            if (student.class_id) {
                console.log('\n=== Checking Class ===');
                const classResult = await pool.query(
                    'SELECT * FROM classes WHERE id = $1',
                    [student.class_id]
                );

                if (classResult.rows.length > 0) {
                    console.log('✅ Class found:');
                    console.log(JSON.stringify(classResult.rows[0], null, 2));
                } else {
                    console.log('❌ Class ID ' + student.class_id + ' not found in classes table');
                }
            } else {
                console.log('\n❌ Student has NO class_id (NULL)');
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error(error);
        process.exit(1);
    }
}

checkStudent();
