const pool = require('./db');

async function cleanupDuplicates() {
    try {
        console.log('=== Cleaning up duplicate students ===\n');

        // Find all students with duplicate student_id
        const duplicates = await pool.query(`
            SELECT student_id, COUNT(*) as count, ARRAY_AGG(id) as ids
            FROM students
            GROUP BY student_id
            HAVING COUNT(*) > 1
        `);

        console.log(`Found ${duplicates.rowCount} students with duplicates:\n`);

        for (const dup of duplicates.rows) {
            console.log(`Student ${dup.student_id}: ${dup.count} records, IDs: ${dup.ids}`);

            // Keep the FIRST id (lowest), delete others
            const idsToKeep = [Math.min(...dup.ids)];
            const idsToDelete = dup.ids.filter(id => id !== idsToKeep[0]);

            console.log(`  Keeping ID ${idsToKeep[0]}, deleting IDs: ${idsToDelete}`);

            if (idsToDelete.length > 0) {
                // Delete duplicate students
                await pool.query(
                    'DELETE FROM students WHERE id = ANY($1)',
                    [idsToDelete]
                );
                console.log(`  ✅ Deleted ${idsToDelete.length} duplicate records\n`);
            }
        }

        // Clean up duplicate enrollments
        console.log('=== Cleaning up duplicate enrollments ===\n');
        const dupEnrollments = await pool.query(`
            SELECT student_id, class_id, COUNT(*) as count, ARRAY_AGG(id) as ids
            FROM class_enrollments
            GROUP BY student_id, class_id
            HAVING COUNT(*) > 1
        `);

        console.log(`Found ${dupEnrollments.rowCount} duplicate enrollments:\n`);

        for (const dup of dupEnrollments.rows) {
            console.log(`Student ${dup.student_id} in Class ${dup.class_id}: ${dup.count} records`);

            // Keep the FIRST enrollment, delete others
            const idsToKeep = [Math.min(...dup.ids)];
            const idsToDelete = dup.ids.filter(id => id !== idsToKeep[0]);

            if (idsToDelete.length > 0) {
                await pool.query(
                    'DELETE FROM class_enrollments WHERE id = ANY($1)',
                    [idsToDelete]
                );
                console.log(`  ✅ Deleted ${idsToDelete.length} duplicate enrollments\n`);
            }
        }

        console.log('✅ Cleanup complete!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

cleanupDuplicates();
