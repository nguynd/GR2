const pool = require('./db');

async function checkConstraints() {
    try {
        // Check constraints on students table
        console.log('=== Students Table Constraints ===\n');
        const constraints = await pool.query(`
            SELECT 
                conname as constraint_name,
                contype as constraint_type,
                pg_get_constraintdef(oid) as definition
            FROM pg_constraint
            WHERE conrelid = 'students'::regclass
            ORDER BY contype, conname
        `);

        constraints.rows.forEach(c => {
            const type = {
                'p': 'PRIMARY KEY',
                'u': 'UNIQUE',
                'f': 'FOREIGN KEY',
                'c': 'CHECK'
            }[c.constraint_type] || c.constraint_type;

            console.log(`${type}: ${c.constraint_name}`);
            console.log(`  ${c.definition}\n`);
        });

        // Check for actual duplicates in student_id
        console.log('=== Checking for Duplicate student_id ===\n');
        const duplicates = await pool.query(`
            SELECT student_id, COUNT(*) as count
            FROM students
            GROUP BY student_id
            HAVING COUNT(*) > 1
        `);

        if (duplicates.rowCount === 0) {
            console.log('✅ No duplicates found! All student_id values are unique.\n');
        } else {
            console.log(`❌ Found ${duplicates.rowCount} duplicate student_id:\n`);
            duplicates.rows.forEach(d => {
                console.log(`  ${d.student_id}: ${d.count} records`);
            });
        }

        // Check total students
        const total = await pool.query('SELECT COUNT(*) FROM students');
        console.log(`Total students in database: ${total.rows[0].count}`);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkConstraints();
