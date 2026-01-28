const pool = require('./db');
const fs = require('fs');
const path = require('path');

async function runMigration() {
    try {
        console.log('Reading migration file...');
        const migrationPath = path.join(__dirname, 'migrations', 'add_password_reset_tokens.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');

        console.log('Running migration...');
        await pool.query(sql);

        console.log('✅ Migration completed successfully!');
        console.log('✅ Table password_reset_tokens created');

        // Verify the table was created
        const result = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'password_reset_tokens'
            ORDER BY ordinal_position;
        `);

        console.log('\nTable schema:');
        result.rows.forEach(row => {
            console.log(`  - ${row.column_name}: ${row.data_type}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    }
}

runMigration();
