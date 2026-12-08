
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
      patientFlow,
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
          COALESCE(b.registered_beds, 0) AS registered_beds,
          COALESCE(b.occupied_beds, 0) AS occupied_beds,
          COALESCE(p.admitted_patients, 0) AS admitted_patients
        FROM departments d
        LEFT JOIN (
          SELECT
            department_id,
            COUNT(*) AS registered_beds,
            COUNT(*) FILTER (WHERE status = 'Occupied') AS occupied_beds
          FROM beds
          GROUP BY department_id
        ) b ON b.department_id = d.id
        LEFT JOIN (
          SELECT
            department_id,
            COUNT(*) FILTER (WHERE status = 'Admitted') AS admitted_patients
          FROM patients
          GROUP BY department_id
        ) p ON p.department_id = d.id
        ORDER BY d.id
      `),
      pool.query(`
        SELECT
          TO_CHAR(days.day, 'Dy') AS day,
          COUNT(p.id) AS admissions
        FROM GENERATE_SERIES(
          CURRENT_DATE - INTERVAL '6 days',
          CURRENT_DATE,
          INTERVAL '1 day'
        ) AS days(day)
        LEFT JOIN patients p
          ON p.admission_date::date = days.day::date
        GROUP BY days.day
        ORDER BY days.day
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
      patient_flow: patientFlow.rows,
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

app.post("/api/patients/:id/discharge", async (req, res) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const patientResult = await client.query(
      `SELECT id, patient_code, full_name, bed_id, status
       FROM patients
       WHERE id = $1
       FOR UPDATE`,
      [req.params.id]
    );

    if (patientResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return res.status(404).json({ error: "Patient not found" });
    }

    const patient = patientResult.rows[0];

    if (patient.status !== "Admitted") {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return res.status(409).json({
        error: "Patient is not currently admitted"
      });
    }

    let releasedBed = null;

    if (patient.bed_id !== null) {
      const bedResult = await client.query(
        `SELECT id, bed_number, status
         FROM beds
         WHERE id = $1
         FOR UPDATE`,
        [patient.bed_id]
      );

      if (
        bedResult.rows.length === 0 ||
        bedResult.rows[0].status !== "Occupied"
      ) {
        await client.query("ROLLBACK");
        transactionStarted = false;
        return res.status(409).json({
          error: "Assigned bed is not available for discharge"
        });
      }

      const bed = bedResult.rows[0];
      releasedBed = bed.bed_number;

      await client.query(
        `INSERT INTO discharge_history
         (patient_id, bed_id, bed_number)
         VALUES ($1, $2, $3)`,
        [patient.id, bed.id, bed.bed_number]
      );

      await client.query(
        `UPDATE beds
         SET status = 'Available',
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [bed.id]
      );
    } else {
      await client.query(
        `INSERT INTO discharge_history (patient_id)
         VALUES ($1)`,
        [patient.id]
      );
    }

    await client.query(
      `UPDATE patients
       SET status = 'Discharged',
           bed_id = NULL
       WHERE id = $1`,
      [patient.id]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    res.json({
      message: "Patient discharged successfully",
      patient: {
        id: patient.id,
        patient_code: patient.patient_code,
        full_name: patient.full_name,
        status: "Discharged"
      },
      released_bed: releasedBed
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error("Discharge API error:", error.message);
    res.status(500).json({ error: "Unable to discharge patient" });
  } finally {
    client.release();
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

// ================= EMERGENCY MANAGEMENT APIs =================

// Get emergency dashboard statistics
app.get("/api/emergencies/stats", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE severity = 'Critical') AS critical,
        COUNT(*) FILTER (WHERE severity = 'High') AS high,
        COUNT(*) FILTER (WHERE severity = 'Medium') AS medium,
        COUNT(*) FILTER (WHERE severity = 'Low') AS low,
        COUNT(*) FILTER (WHERE response_status = 'Waiting') AS waiting,
        COUNT(*) FILTER (WHERE response_status = 'In Progress') AS in_progress,
        COUNT(*) FILTER (WHERE response_status = 'Resolved') AS resolved
      FROM emergency_cases
    `);

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Emergency stats API error:", error.message);
    res.status(500).json({ error: "Unable to load emergency statistics" });
  }
});

app.get("/api/departments", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        d.id,
        d.name,
        d.total_beds,
        COUNT(DISTINCT b.id) AS registered_beds,
        COUNT(DISTINCT b.id) FILTER (
          WHERE b.status = 'Occupied'
        ) AS occupied_beds,
        COUNT(DISTINCT b.id) FILTER (
          WHERE b.status = 'Available'
        ) AS available_beds,
        COUNT(DISTINCT b.id) FILTER (
          WHERE b.status = 'Maintenance'
        ) AS maintenance_beds,
        COUNT(DISTINCT p.id) AS total_patients,
        COUNT(DISTINCT p.id) FILTER (
          WHERE p.status = 'Admitted'
        ) AS admitted_patients
      FROM departments d
      LEFT JOIN beds b ON b.department_id = d.id
      LEFT JOIN patients p ON p.department_id = d.id
      GROUP BY d.id, d.name, d.total_beds
      ORDER BY d.id
    `);

    res.set("Cache-Control", "no-store");
    res.json(result.rows);
  } catch (error) {
    console.error("Departments API error:", error.message);
    res.status(500).json({
      error: "Unable to load department data"
    });
  }
});

// Get all emergency cases
app.get("/api/emergencies", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        e.id,
        e.case_number,
        e.patient_id,
        p.patient_code,
        p.full_name AS patient_name,
        e.emergency_type,
        e.severity,
        e.assigned_doctor,
        e.department_id,
        d.name AS department,
        e.response_status,
        e.reported_at,
        e.resolved_at,
        e.notes
      FROM emergency_cases e
      LEFT JOIN patients p ON e.patient_id = p.id
      LEFT JOIN departments d ON e.department_id = d.id
      ORDER BY
        CASE e.severity
          WHEN 'Critical' THEN 1
          WHEN 'High' THEN 2
          WHEN 'Medium' THEN 3
          WHEN 'Low' THEN 4
        END,
        e.reported_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Emergencies API error:", error.message);
    res.status(500).json({ error: "Unable to load emergency cases" });
  }
});

// Register a new emergency case
app.post("/api/emergencies", async (req, res) => {
  try {
    const {
      case_number,
      patient_id,
      emergency_type,
      severity,
      assigned_doctor,
      department_id,
      notes,
    } = req.body;

    if (!case_number || !emergency_type || !severity) {
      return res.status(400).json({
        error: "Case number, emergency type and severity are required",
      });
    }

    const validSeverities = ["Critical", "High", "Medium", "Low"];

    if (!validSeverities.includes(severity)) {
      return res.status(400).json({ error: "Invalid severity level" });
    }

    const result = await pool.query(
      `INSERT INTO emergency_cases
        (case_number, patient_id, emergency_type, severity,
         assigned_doctor, department_id, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        case_number.trim(),
        patient_id || null,
        emergency_type.trim(),
        severity,
        assigned_doctor || null,
        department_id || null,
        notes || null,
      ]
    );

    res.status(201).json({
      message: "Emergency case registered successfully",
      emergency: result.rows[0],
    });
  } catch (error) {
    console.error("Create emergency API error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({ error: "Case number already exists" });
    }

    if (error.code === "23503") {
      return res.status(400).json({ error: "Invalid patient or department ID" });
    }

    res.status(500).json({ error: "Unable to register emergency case" });
  }
});

// Update emergency response status
app.patch("/api/emergencies/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { response_status } = req.body;

    const validStatuses = ["Waiting", "In Progress", "Resolved"];

    if (!validStatuses.includes(response_status)) {
      return res.status(400).json({ error: "Invalid response status" });
    }

    const result = await pool.query(
      `UPDATE emergency_cases
       SET response_status = $1::varchar,
           resolved_at = CASE
             WHEN $1::text = 'Resolved' THEN CURRENT_TIMESTAMP
             ELSE NULL
           END
       WHERE id = $2::integer
       RETURNING *`,
      [response_status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Emergency case not found" });
    }

    res.json({
      message: "Emergency status updated successfully",
      emergency: result.rows[0],
    });
  } catch (error) {
    console.error("Update emergency API error:", error.message);
    res.status(500).json({ error: "Unable to update emergency status" });
  }
});


// STAFF AND TASKS API ROUTES

app.get("/api/staff", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        s.id,
        s.employee_code,
        s.full_name,
        s.role,
        s.email,
        s.phone,
        s.department_id,
        d.name AS department_name,
        s.shift,
        s.employment_status,
        s.joining_date
      FROM staff s
      LEFT JOIN departments d ON s.department_id = d.id
      ORDER BY s.id
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get staff API error:", error.message);
    res.status(500).json({ error: "Unable to load staff" });
  }
});

app.post("/api/staff", async (req, res) => {
  try {
    const {
      employee_code, full_name, role, email, phone,
      department_id, shift, employment_status
    } = req.body;

    if (!employee_code || !full_name || !role) {
      return res.status(400).json({
        error: "Employee code, full name and role are required"
      });
    }

    const result = await pool.query(`
      INSERT INTO staff
      (employee_code, full_name, role, email, phone,
       department_id, shift, employment_status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [
      employee_code, full_name, role, email || null,
      phone || null, department_id || null,
      shift || "Morning", employment_status || "Active"
    ]);

    res.status(201).json({
      message: "Staff member created successfully",
      staff: result.rows[0]
    });
  } catch (error) {
    console.error("Create staff API error:", error.message);
    res.status(500).json({ error: "Unable to create staff member" });
  }
});

app.patch("/api/staff/:id/status", async (req, res) => {
  try {
    const { employment_status } = req.body;
    const allowed = ["Active", "On Leave", "Inactive"];

    if (!allowed.includes(employment_status)) {
      return res.status(400).json({ error: "Invalid employment status" });
    }

    const result = await pool.query(
      `UPDATE staff SET employment_status = $1
       WHERE id = $2 RETURNING *`,
      [employment_status, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Staff member not found" });
    }

    res.json({
      message: "Staff status updated successfully",
      staff: result.rows[0]
    });
  } catch (error) {
    console.error("Update staff API error:", error.message);
    res.status(500).json({ error: "Unable to update staff status" });
  }
});

app.get("/api/tasks", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        t.id,
        t.title,
        t.description,
        t.assigned_to,
        s.full_name AS assigned_staff,
        s.role AS staff_role,
        t.department_id,
        d.name AS department_name,
        t.priority,
        t.status,
        t.due_date,
        t.created_at,
        t.updated_at
      FROM staff_tasks t
      LEFT JOIN staff s ON t.assigned_to = s.id
      LEFT JOIN departments d ON t.department_id = d.id
      ORDER BY t.due_date NULLS LAST, t.id
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Get tasks API error:", error.message);
    res.status(500).json({ error: "Unable to load tasks" });
  }
});

app.post("/api/tasks", async (req, res) => {
  try {
    const {
      title, description, assigned_to, department_id,
      priority, status, due_date
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Task title is required" });
    }

    const result = await pool.query(`
      INSERT INTO staff_tasks
      (title, description, assigned_to, department_id,
       priority, status, due_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [
      title, description || null, assigned_to || null,
      department_id || null, priority || "Medium",
      status || "Pending", due_date || null
    ]);

    res.status(201).json({
      message: "Task created successfully",
      task: result.rows[0]
    });
  } catch (error) {
    console.error("Create task API error:", error.message);
    res.status(500).json({ error: "Unable to create task" });
  }
});

app.patch("/api/tasks/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["Pending", "In Progress", "Completed", "Cancelled"];

    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid task status" });
    }

    const result = await pool.query(
      `UPDATE staff_tasks
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({
      message: "Task status updated successfully",
      task: result.rows[0]
    });
  } catch (error) {
    console.error("Update task API error:", error.message);
    res.status(500).json({ error: "Unable to update task status" });
  }
});


app.get("/api/reports", async (req, res) => {
  try {
    const [
      patients,
      beds,
      appointments,
      departments,
      emergencies,
      staff,
      tasks,
      monthlyPatients
    ] = await Promise.all([
      pool.query(`
        SELECT
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE status = 'Admitted') AS admitted,
          COUNT(*) FILTER (WHERE status = 'Discharged') AS discharged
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
          COUNT(*) FILTER (WHERE status = 'In Progress') AS in_progress,
          COUNT(*) FILTER (WHERE status = 'Completed') AS completed
        FROM appointments
      `),
      pool.query(`
        SELECT
          d.id,
          d.name,
          d.total_beds,
          COALESCE(b.registered_beds, 0) AS registered_beds,
          COALESCE(b.occupied_beds, 0) AS occupied_beds,
          COALESCE(p.admitted_patients, 0) AS admitted_patients
        FROM departments d
        LEFT JOIN (
          SELECT
            department_id,
            COUNT(*) AS registered_beds,
            COUNT(*) FILTER (WHERE status = 'Occupied') AS occupied_beds
          FROM beds
          GROUP BY department_id
        ) b ON b.department_id = d.id
        LEFT JOIN (
          SELECT
            department_id,
            COUNT(*) AS admitted_patients
          FROM patients
          WHERE status = 'Admitted'
          GROUP BY department_id
        ) p ON p.department_id = d.id
        ORDER BY d.name
      `),
      pool.query(`
        SELECT
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE severity = 'Critical') AS critical,
          COUNT(*) FILTER (WHERE severity = 'High') AS high,
          COUNT(*) FILTER (WHERE response_status = 'Waiting') AS waiting,
          COUNT(*) FILTER (WHERE response_status = 'In Progress') AS in_progress,
          COUNT(*) FILTER (WHERE response_status = 'Resolved') AS resolved
        FROM emergency_cases
      `),
      pool.query(`
        SELECT
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE employment_status = 'Active') AS active,
          COUNT(*) FILTER (WHERE employment_status = 'On Leave') AS on_leave,
          COUNT(*) FILTER (WHERE employment_status = 'Inactive') AS inactive
        FROM staff
      `),
      pool.query(`
        SELECT
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE status = 'Pending') AS pending,
          COUNT(*) FILTER (WHERE status = 'In Progress') AS in_progress,
          COUNT(*) FILTER (WHERE status = 'Completed') AS completed,
          COUNT(*) FILTER (WHERE status = 'Cancelled') AS cancelled
        FROM staff_tasks
      `),
      pool.query(`
        SELECT
          TO_CHAR(months.month, 'Mon YYYY') AS month,
          COUNT(p.id) AS total
        FROM generate_series(
          date_trunc('month', CURRENT_DATE) - INTERVAL '5 months',
          date_trunc('month', CURRENT_DATE),
          INTERVAL '1 month'
        ) AS months(month)
        LEFT JOIN patients p
          ON date_trunc('month', p.admission_date) = months.month
        GROUP BY months.month
        ORDER BY months.month
      `)
    ]);

    res.json({
      generated_at: new Date().toISOString(),
      patients: patients.rows[0],
      beds: beds.rows[0],
      appointments: appointments.rows[0],
      departments: departments.rows,
      emergencies: emergencies.rows[0],
      staff: staff.rows[0],
      tasks: tasks.rows[0],
      monthly_patients: monthlyPatients.rows
    });
  } catch (error) {
    console.error("Reports API error:", error.message);
    res.status(500).json({ error: "Unable to generate reports" });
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

