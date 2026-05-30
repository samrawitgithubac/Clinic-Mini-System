const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const dotenv = require("dotenv");
const { Pool } = require("pg");
const { isSmtpConfigured, sendPasswordResetEmail } = require("./mail");

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || "clinic_dev_secret";
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@localhost:5432/clinic_mini_system";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@clinic.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@12345";
const allowedStatuses = ["pending", "accepted", "rejected", "completed"];
const allowedPriorities = ["low", "medium", "high"];

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
});

app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());

function createToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      name: user.full_name,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "2h" }
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: missing token." });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch (_error) {
    return res.status(401).json({ message: "Unauthorized: invalid token." });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: "Forbidden." });
    }
    return next();
  };
}

async function migrateAppointmentsTable() {
  await pool.query(`
    ALTER TABLE appointments
    ADD COLUMN IF NOT EXISTS rejection_comment TEXT;
  `);
  console.log("Database ready: appointments.rejection_comment column verified.");
}

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(120) NOT NULL,
      email VARCHAR(120) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'patient')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS appointments (
      id SERIAL PRIMARY KEY,
      patient_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      patient_name VARCHAR(120) NOT NULL,
      doctor_name VARCHAR(120) NOT NULL,
      phone_number VARCHAR(30),
      appointment_date TIMESTAMPTZ NOT NULL,
      reason TEXT NOT NULL,
      notes TEXT,
      status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected', 'completed')) DEFAULT 'pending',
      rejection_comment TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await migrateAppointmentsTable();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id SERIAL PRIMARY KEY,
      user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS medical_records (
      id SERIAL PRIMARY KEY,
      patient_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      diagnosis TEXT NOT NULL,
      blood_pressure VARCHAR(20),
      heart_rate INT,
      temperature NUMERIC(4,1),
      clinical_notes TEXT,
      created_by INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS prescriptions (
      id SERIAL PRIMARY KEY,
      patient_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      medication_name VARCHAR(120) NOT NULL,
      dosage VARCHAR(120) NOT NULL,
      frequency VARCHAR(120) NOT NULL,
      duration_days INT NOT NULL,
      instructions TEXT,
      priority VARCHAR(20) NOT NULL DEFAULT 'medium'
        CHECK (priority IN ('low', 'medium', 'high')),
      prescribed_by INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const existingAdmin = await pool.query("SELECT id FROM users WHERE email = $1", [
    ADMIN_EMAIL.toLowerCase(),
  ]);
  if (existingAdmin.rowCount === 0) {
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await pool.query(
      "INSERT INTO users (full_name, email, password_hash, role) VALUES ($1, $2, $3, 'admin')",
      ["Clinic Admin", ADMIN_EMAIL.toLowerCase(), hash]
    );
    console.log(`Seeded admin account: ${ADMIN_EMAIL}`);
  }
}

app.get("/", async (_req, res) => {
  let database = "unknown";
  try {
    await pool.query("SELECT 1");
    database = "connected";
  } catch (_error) {
    database = "disconnected";
  }

  return res.json({
    name: "Clinic Mini System API",
    status: "running",
    database,
    healthCheck: "/api/health",
    note: "This is the backend API only. Deploy the Next.js frontend separately and set NEXT_PUBLIC_API_URL to this host + /api",
    endpoints: {
      health: "GET /api/health",
      signup: "POST /api/auth/signup",
      login: "POST /api/auth/login",
      forgotPassword: "POST /api/auth/forgot-password",
      resetPassword: "POST /api/auth/reset-password",
      appointments: "GET /api/appointments (auth required)",
    },
  });
});

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    return res.json({ status: "ok", database: "connected" });
  } catch (_error) {
    return res.status(500).json({ status: "error", database: "disconnected" });
  }
});

app.post("/api/auth/signup", async (req, res) => {
  const { fullName, email, password } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ message: "fullName, email, password are required." });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, 'patient')
       RETURNING id, full_name, email, role`,
      [String(fullName).trim(), String(email).toLowerCase().trim(), hash]
    );
    const user = result.rows[0];
    const token = createToken(user);
    return res.status(201).json({ token, user });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Email already registered." });
    }
    return res.status(500).json({ message: "Unable to create account." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      String(email).toLowerCase().trim(),
    ]);
    if (result.rowCount === 0) {
      return res.status(401).json({ message: "Invalid credentials." });
    }
    const user = result.rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials." });
    }
    const token = createToken(user);
    return res.json({
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (_error) {
    return res.status(500).json({ message: "Login failed." });
  }
});

const forgotPasswordMessage =
  "If an account exists for this email, a password reset link has been sent.";

app.post("/api/auth/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Email is required." });
  }

  const normalizedEmail = String(email).toLowerCase().trim();

  try {
    const userResult = await pool.query("SELECT id, full_name, email FROM users WHERE email = $1", [
      normalizedEmail,
    ]);

    if (userResult.rowCount > 0) {
      const user = userResult.rows[0];
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      await pool.query(
        "DELETE FROM password_reset_tokens WHERE user_id = $1 AND used_at IS NULL",
        [user.id]
      );

      await pool.query(
        `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
         VALUES ($1, $2, $3)`,
        [user.id, tokenHash, expiresAt.toISOString()]
      );

      const resetUrl = `${FRONTEND_ORIGIN.replace(/\/$/, "")}/reset-password?token=${rawToken}`;

      if (isSmtpConfigured()) {
        await sendPasswordResetEmail({
          to: user.email,
          resetUrl,
          userName: user.full_name,
        });
      } else {
        console.log(`[password-reset] SMTP not configured. Reset link for ${user.email}:`);
        console.log(resetUrl);
      }
    }

    return res.json({ message: forgotPasswordMessage });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    return res.status(500).json({ message: "Unable to process password reset request." });
  }
});

app.get("/api/auth/reset-password/validate", async (req, res) => {
  const { token } = req.query;
  if (!token) {
    return res.status(400).json({ valid: false, message: "Token is required." });
  }

  const tokenHash = crypto.createHash("sha256").update(String(token)).digest("hex");
  const result = await pool.query(
    `SELECT id FROM password_reset_tokens
     WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()`,
    [tokenHash]
  );

  if (result.rowCount === 0) {
    return res.status(400).json({ valid: false, message: "Invalid or expired reset link." });
  }

  return res.json({ valid: true });
});

app.post("/api/auth/reset-password", async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) {
    return res.status(400).json({ message: "Token and password are required." });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  const tokenHash = crypto.createHash("sha256").update(String(token)).digest("hex");

  try {
    const tokenResult = await pool.query(
      `SELECT prt.id, prt.user_id
       FROM password_reset_tokens prt
       WHERE prt.token_hash = $1 AND prt.used_at IS NULL AND prt.expires_at > NOW()`,
      [tokenHash]
    );

    if (tokenResult.rowCount === 0) {
      return res.status(400).json({ message: "Invalid or expired reset link." });
    }

    const { id: resetId, user_id: userId } = tokenResult.rows[0];
    const passwordHash = await bcrypt.hash(String(password), 10);

    await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [
      passwordHash,
      userId,
    ]);
    await pool.query(
      "UPDATE password_reset_tokens SET used_at = NOW() WHERE id = $1",
      [resetId]
    );
    await pool.query(
      "DELETE FROM password_reset_tokens WHERE user_id = $1 AND used_at IS NULL",
      [userId]
    );

    return res.json({ message: "Password updated successfully. You can log in now." });
  } catch (error) {
    console.error("Reset password error:", error.message);
    return res.status(500).json({ message: "Unable to reset password." });
  }
});

app.get("/api/auth/me", authenticateToken, async (req, res) => {
  const result = await pool.query(
    "SELECT id, full_name, email, role, created_at FROM users WHERE id = $1",
    [req.user.userId]
  );
  return res.json(result.rows[0]);
});

app.get("/api/patients", authenticateToken, requireRole("admin"), async (_req, res) => {
  const result = await pool.query(
    `SELECT id, full_name, email, created_at
     FROM users
     WHERE role = 'patient'
     ORDER BY created_at DESC`
  );
  return res.json(result.rows);
});

app.get("/api/dashboard/summary", authenticateToken, async (req, res) => {
  const values = [];
  const patientWhere = req.user.role === "patient" ? "WHERE patient_id = $1" : "";
  if (req.user.role === "patient") {
    values.push(req.user.userId);
  }

  const appointmentsCount = await pool.query(
    `SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
      COUNT(*) FILTER (WHERE status = 'accepted')::int AS accepted,
      COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected,
      COUNT(*) FILTER (WHERE status = 'completed')::int AS completed
     FROM appointments ${patientWhere}`,
    values
  );

  const recordsCount = await pool.query(
    `SELECT COUNT(*)::int AS total FROM medical_records ${patientWhere}`,
    values
  );
  const prescriptionsCount = await pool.query(
    `SELECT COUNT(*)::int AS total FROM prescriptions ${patientWhere}`,
    values
  );

  return res.json({
    appointments: appointmentsCount.rows[0],
    medicalRecords: recordsCount.rows[0].total,
    prescriptions: prescriptionsCount.rows[0].total,
  });
});

app.get("/api/appointments", authenticateToken, async (req, res) => {
  const { status } = req.query;
  let query = `
    SELECT a.*, u.full_name as patient_full_name, u.email as patient_email
    FROM appointments a
    JOIN users u ON u.id = a.patient_id
  `;
  const values = [];
  const whereParts = [];

  if (req.user.role === "patient") {
    values.push(req.user.userId);
    whereParts.push(`a.patient_id = $${values.length}`);
  }
  if (status && allowedStatuses.includes(status)) {
    values.push(status);
    whereParts.push(`a.status = $${values.length}`);
  }
  if (whereParts.length > 0) {
    query += ` WHERE ${whereParts.join(" AND ")}`;
  }
  query += " ORDER BY a.appointment_date ASC";

  const result = await pool.query(query, values);
  return res.json(result.rows);
});

app.post("/api/appointments", authenticateToken, requireRole("patient"), async (req, res) => {
  const { doctorName, phoneNumber, appointmentDate, reason, notes } = req.body;
  if (!doctorName || !appointmentDate || !reason) {
    return res.status(400).json({
      message: "doctorName, appointmentDate and reason are required.",
    });
  }

  const dateValue = new Date(appointmentDate);
  if (Number.isNaN(dateValue.getTime()) || dateValue.getTime() < Date.now()) {
    return res.status(400).json({ message: "Appointment date must be valid and in the future." });
  }

  const userResult = await pool.query("SELECT full_name FROM users WHERE id = $1", [
    req.user.userId,
  ]);
  const patientName = userResult.rows[0]?.full_name;

  const result = await pool.query(
    `INSERT INTO appointments
    (patient_id, patient_name, doctor_name, phone_number, appointment_date, reason, notes)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [
      req.user.userId,
      patientName,
      String(doctorName).trim(),
      phoneNumber ? String(phoneNumber).trim() : "",
      dateValue.toISOString(),
      String(reason).trim(),
      notes ? String(notes).trim() : "",
    ]
  );
  return res.status(201).json(result.rows[0]);
});

app.patch(
  "/api/appointments/:id/status",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    const appointmentId = Number(req.params.id);
    const { status, rejectionComment } = req.body;
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: `status must be one of: ${allowedStatuses.join(", ")}`,
      });
    }

    if (status === "rejected") {
      const comment = rejectionComment ? String(rejectionComment).trim() : "";
      if (!comment) {
        return res.status(400).json({
          message: "A rejection comment is required when rejecting an appointment.",
        });
      }
    }

    const commentValue =
      status === "rejected" && rejectionComment
        ? String(rejectionComment).trim()
        : null;

    const result = await pool.query(
      `UPDATE appointments
      SET status = $1,
          rejection_comment = $2,
          updated_at = NOW()
      WHERE id = $3
      RETURNING *`,
      [status, commentValue, appointmentId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Appointment not found." });
    }
    return res.json(result.rows[0]);
  }
);

app.get("/api/medical-records", authenticateToken, async (req, res) => {
  const values = [];
  let query = `
    SELECT mr.*, p.full_name AS patient_name, p.email AS patient_email, c.full_name AS clinician_name
    FROM medical_records mr
    JOIN users p ON p.id = mr.patient_id
    JOIN users c ON c.id = mr.created_by
  `;
  if (req.user.role === "patient") {
    values.push(req.user.userId);
    query += ` WHERE mr.patient_id = $${values.length}`;
  }
  query += " ORDER BY mr.created_at DESC";

  const result = await pool.query(query, values);
  return res.json(result.rows);
});

app.post("/api/medical-records", authenticateToken, requireRole("admin"), async (req, res) => {
  const {
    patientId,
    diagnosis,
    bloodPressure = "",
    heartRate = null,
    temperature = null,
    clinicalNotes = "",
  } = req.body;

  if (!patientId || !diagnosis) {
    return res.status(400).json({ message: "patientId and diagnosis are required." });
  }

  const result = await pool.query(
    `INSERT INTO medical_records
    (patient_id, diagnosis, blood_pressure, heart_rate, temperature, clinical_notes, created_by)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [
      Number(patientId),
      String(diagnosis).trim(),
      String(bloodPressure).trim(),
      heartRate ? Number(heartRate) : null,
      temperature ? Number(temperature) : null,
      String(clinicalNotes).trim(),
      req.user.userId,
    ]
  );
  return res.status(201).json(result.rows[0]);
});

app.get("/api/prescriptions", authenticateToken, async (req, res) => {
  const values = [];
  let query = `
    SELECT pr.*, p.full_name AS patient_name, p.email AS patient_email, c.full_name AS clinician_name
    FROM prescriptions pr
    JOIN users p ON p.id = pr.patient_id
    JOIN users c ON c.id = pr.prescribed_by
  `;
  if (req.user.role === "patient") {
    values.push(req.user.userId);
    query += ` WHERE pr.patient_id = $${values.length}`;
  }
  query += " ORDER BY pr.created_at DESC";

  const result = await pool.query(query, values);
  return res.json(result.rows);
});

app.post("/api/prescriptions", authenticateToken, requireRole("admin"), async (req, res) => {
  const {
    patientId,
    medicationName,
    dosage,
    frequency,
    durationDays,
    instructions = "",
    priority = "medium",
  } = req.body;

  if (!patientId || !medicationName || !dosage || !frequency || !durationDays) {
    return res.status(400).json({
      message: "patientId, medicationName, dosage, frequency, and durationDays are required.",
    });
  }
  if (!allowedPriorities.includes(priority)) {
    return res.status(400).json({
      message: `priority must be one of: ${allowedPriorities.join(", ")}`,
    });
  }

  const result = await pool.query(
    `INSERT INTO prescriptions
    (patient_id, medication_name, dosage, frequency, duration_days, instructions, priority, prescribed_by)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,
    [
      Number(patientId),
      String(medicationName).trim(),
      String(dosage).trim(),
      String(frequency).trim(),
      Number(durationDays),
      String(instructions).trim(),
      priority,
      req.user.userId,
    ]
  );
  return res.status(201).json(result.rows[0]);
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to initialize database:", error.message);
    process.exit(1);
  });
