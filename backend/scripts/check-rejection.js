require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
});

async function main() {
  const cols = await pool.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_name = 'appointments' ORDER BY ordinal_position`
  );
  console.log("columns:", cols.rows.map((r) => r.column_name));

  const rows = await pool.query(
    `SELECT id, status, rejection_comment FROM appointments ORDER BY id DESC LIMIT 5`
  );
  console.log("appointments:", rows.rows);
  await pool.end();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
