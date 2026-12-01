const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

async function migrate() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
  console.log('[db] Schema applied successfully.');
}

if (require.main === module) {
  migrate()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[db] Migration failed:', err.message);
      await pool.end();
      process.exit(1);
    });
}

module.exports = { migrate };
