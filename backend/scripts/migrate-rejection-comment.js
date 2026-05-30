require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
});

async function main() {
  await pool.query(`
    ALTER TABLE appointments
    ADD COLUMN IF NOT EXISTS rejection_comment TEXT;
  `);
  console.log("OK: rejection_comment column ensured on appointments table.");
  await pool.end();
}

main().catch((e) => {
  console.error("Migration failed:", e.message);
  process.exit(1);
});
