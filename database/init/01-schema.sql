-- MediOps 360
-- Reconstructed PostgreSQL schema based on backend/index.js.
-- This is a reconstructed schema, not a recovered original database dump.

CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    total_beds INTEGER
);

CREATE TABLE beds (
    id SERIAL PRIMARY KEY,
    bed_number VARCHAR(20) NOT NULL UNIQUE,
    department_id INTEGER REFERENCES departments(id),
    status VARCHAR(20) NOT NULL DEFAULT 'Available'
        CHECK (status IN ('Available', 'Occupied', 'Maintenance')),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE patients (
    id SERIAL PRIMARY KEY,
    patient_code VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    age INTEGER CHECK (age >= 0 AND age <= 120),
    gender VARCHAR(20),
    department_id INTEGER REFERENCES departments(id),
    bed_id INTEGER REFERENCES beds(id),
    admission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(30) DEFAULT 'Admitted'
        CHECK (status IN ('Admitted', 'Discharged')),
    address TEXT
);

CREATE TABLE appointments (
    id SERIAL PRIMARY KEY,
    patient_name VARCHAR(150),
    doctor_name VARCHAR(150),
    appointment_date TIMESTAMP,
    status VARCHAR(30) DEFAULT 'Scheduled',
    department_id INTEGER REFERENCES departments(id)
);

CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    activity_type VARCHAR(100),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE discharge_history (
    id SERIAL PRIMARY KEY,
    patient_id INTEGER NOT NULL REFERENCES patients(id),
    bed_id INTEGER REFERENCES beds(id),
    bed_number VARCHAR(20),
    discharged_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE emergency_cases (
    id SERIAL PRIMARY KEY,
    case_number VARCHAR(50) NOT NULL UNIQUE,
    patient_id INTEGER REFERENCES patients(id),
    emergency_type VARCHAR(150) NOT NULL,
    severity VARCHAR(20) NOT NULL
        CHECK (severity IN ('Critical', 'High', 'Medium', 'Low')),
    assigned_doctor VARCHAR(150),
    department_id INTEGER REFERENCES departments(id),
    response_status VARCHAR(30) NOT NULL DEFAULT 'Waiting'
        CHECK (response_status IN ('Waiting', 'In Progress', 'Resolved')),
    reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    notes TEXT
);

CREATE TABLE staff (
    id SERIAL PRIMARY KEY,
    employee_code VARCHAR(30) UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(30),
    department_id INTEGER REFERENCES departments(id),
    shift VARCHAR(30) DEFAULT 'Morning',
    employment_status VARCHAR(20) DEFAULT 'Active'
        CHECK (employment_status IN ('Active', 'On Leave', 'Inactive')),
    joining_date DATE DEFAULT CURRENT_DATE
);

CREATE TABLE staff_tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    assigned_to INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    department_id INTEGER REFERENCES departments(id),
    priority VARCHAR(20) DEFAULT 'Medium',
    status VARCHAR(30) DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'In Progress', 'Completed', 'Cancelled')),
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for commonly joined and filtered columns.
CREATE INDEX idx_beds_department_id ON beds(department_id);
CREATE INDEX idx_beds_status ON beds(status);
CREATE INDEX idx_patients_department_id ON patients(department_id);
CREATE INDEX idx_patients_bed_id ON patients(bed_id);
CREATE INDEX idx_patients_status ON patients(status);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_department_id ON appointments(department_id);
CREATE INDEX idx_discharge_history_patient_id ON discharge_history(patient_id);
CREATE INDEX idx_emergency_cases_severity ON emergency_cases(severity);
CREATE INDEX idx_emergency_cases_response_status ON emergency_cases(response_status);
CREATE INDEX idx_staff_department_id ON staff(department_id);
CREATE INDEX idx_staff_tasks_assigned_to ON staff_tasks(assigned_to);
CREATE INDEX idx_staff_tasks_department_id ON staff_tasks(department_id);
CREATE INDEX idx_staff_tasks_due_date ON staff_tasks(due_date);
