# Database Migration Instructions

## Run Migration

Since psql is not directly available in your PowerShell environment, you have a few options to run the migration:

### Option 1: Using pgAdmin (Recommended)
1. Open pgAdmin
2. Connect to your database server (localhost:2603)
3. Navigate to your database `gr1`
4. Open the Query Tool (Tools → Query Tool)
5. Open and run the migration file: `be/migrations/add_password_reset_tokens.sql`

### Option 2: Using Node.js Script
Run this command from the `be` directory:

```bash
node -e "const pool = require('./db'); const fs = require('fs'); const sql = fs.readFileSync('./migrations/add_password_reset_tokens.sql', 'utf8'); pool.query(sql).then(() => { console.log('Migration completed'); process.exit(0); }).catch(err => { console.error('Migration failed:', err); process.exit(1); });"
```

### Option 3: Manual Execution
Copy the SQL content from `be/migrations/add_password_reset_tokens.sql` and execute it directly in your PostgreSQL client.

## Verify Migration

After running the migration, verify the table was created:

```sql
SELECT * FROM password_reset_tokens;
```

You should see an empty table with the correct schema.
