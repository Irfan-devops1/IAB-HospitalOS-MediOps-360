
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      status: "healthy",
      database: "connected",
      application: "MediOps 360",
    });
  } catch (error) {
    res.status(500).json({
      status: "unhealthy",
      database: "disconnected",
    });
  }
});

app.get("/api/dashboard", async (req, res) => {
  try {
    const [
      patients,
      beds,
      appointments,
      departments,
      activities,
    ] = await Promise.all([
      pool.query(`
        SELECT
          COUNT(*) FILTER (WHERE status = 'Admitted') AS admitted,
          COUNT(*) AS total
        FROM patients
      `),
      pool.query(`
        SELECT
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE status = 'Occupied') AS occupied,
          COUNT(*) FILTER (WHERE status = 'Available') AS available,
          COUNT(*) FILTER (WHERE status = 'Maintenance') AS maintenance
        FROM beds
      `),
      pool.query(`
        SELECT
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE status = 'Scheduled') AS scheduled,
          COUNT(*) FILTER (WHERE status = 'Completed') AS completed,
          COUNT(*) FILTER (WHERE status = 'In Progress') AS in_progress
        FROM appointments
        WHERE appointment_date::date = CURRENT_DATE
      `),
      pool.query(`
        SELECT
          d.id,
          d.name,
          d.total_beds,
          COUNT(b.id) AS registered_beds,
          COUNT(b.id) FILTER (WHERE b.status = 'Occupied') AS occupied_beds
        FROM departments d
        LEFT JOIN beds b ON b.department_id = d.id
        GROUP BY d.id
        ORDER BY d.id
      `),
      pool.query(`
        SELECT id, activity_type, description, created_at
        FROM activity_logs
        ORDER BY created_at DESC
        LIMIT 10
      `),
    ]);

    res.json({
      patients: patients.rows[0],
      beds: beds.rows[0],
      appointments: appointments.rows[0],
      departments: departments.rows,
      activities: activities.rows,
    });
  } catch (error) {
    console.error("Dashboard API error:", error.message);
    res.status(500).json({ error: "Unable to load dashboard data" });
  }
});

app.get("/api/patients", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.id, p.patient_code, p.full_name, p.age,
       p.gender, p.address, p.status, d.name AS department,
       b.bed_number
      FROM patients p
      LEFT JOIN departments d ON p.department_id = d.id
      LEFT JOIN beds b ON p.bed_id = b.id
      ORDER BY p.id DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Patients API error:", error.message);
    res.status(500).json({ error: "Unable to load patients" });
  }
});

app.get("/api/appointments", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.id, a.patient_name, a.doctor_name,
             a.appointment_date, a.status,
             d.name AS department
      FROM appointments a
      LEFT JOIN departments d ON a.department_id = d.id
      ORDER BY a.appointment_date
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Appointments API error:", error.message);
    res.status(500).json({ error: "Unable to load appointments" });
  }
});

app.get("/api/beds", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT b.id, b.bed_number, b.status,
             d.name AS department
      FROM beds b
      LEFT JOIN departments d ON b.department_id = d.id
      ORDER BY b.bed_number
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Beds API error:", error.message);
    res.status(500).json({ error: "Unable to load beds" });
  }
});

app.get("/", (req, res) => {
  res.json({ message: "Welcome to MediOps 360 API" });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`MediOps 360 API running on port ${PORT}`);
});

async function shutdown() {
  console.log("Shutting down API...");
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

