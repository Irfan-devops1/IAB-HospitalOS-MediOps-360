-- MediOps 360 reconstructed seed data.
-- Unknown original values are deliberately left NULL.

BEGIN;

-- Department mapping inferred from bed prefixes and application references.
INSERT INTO departments (id, name, total_beds) VALUES
(1, 'Cardiology', NULL),
(2, 'Neurology', NULL),
(3, 'Orthopedics', NULL),
(4, 'Emergency', NULL),
(5, 'General Medicine', NULL);

-- Confirmed patient bed assignments.
INSERT INTO beds (id, bed_number, department_id, status) VALUES
(1, 'CAR-101', 1, 'Occupied'),
(2, 'NEU-101', 2, 'Occupied'),
(3, 'ORT-101', 3, 'Occupied'),
(4, 'EMR-101', 4, 'Occupied'),
(5, 'GEN-101', 5, 'Occupied');

-- Confirmed patient names and codes.
-- Original age, gender, address and admission dates are unknown.
INSERT INTO patients
(id, patient_code, full_name, age, gender, department_id,
 bed_id, admission_date, status, address)
VALUES
(1, 'PAT-1001', 'Aamir Hussain', NULL, NULL, 1, 1, NULL, 'Admitted', NULL),
(2, 'PAT-1002', 'Faisal Qureshi', NULL, NULL, 2, 2, NULL, 'Admitted', NULL),
(3, 'PAT-1003', 'M. Hamza', NULL, NULL, 3, 3, NULL, 'Admitted', NULL),
(4, 'PAT-1004', 'Muhammad Yahya', NULL, NULL, 4, 4, NULL, 'Admitted', NULL),
(5, 'PAT-1005', 'Zirhan', NULL, NULL, 5, 5, NULL, 'Admitted', NULL);

-- Confirmed doctor names and registered status.
-- Original employee codes and contact information are unknown.
INSERT INTO staff
(id, employee_code, full_name, role, email, phone,
 department_id, shift, employment_status, joining_date)
VALUES
(1, NULL, 'Dr. Irfan Ahmad', 'Doctor', NULL, NULL, NULL, NULL, 'Active', NULL),
(2, NULL, 'Dr. Haroon Bashir', 'Doctor', NULL, NULL, NULL, NULL, 'Active', NULL),
(3, NULL, 'Dr. Imran Khan', 'Doctor', NULL, NULL, NULL, NULL, 'Active', NULL),
(4, NULL, 'Dr. Tajjamul Khan', 'Doctor', NULL, NULL, NULL, NULL, 'Active', NULL),
(5, NULL, 'Dr. Mubashir Bashir', 'Doctor', NULL, NULL, NULL, NULL, 'Active', NULL);

-- Confirmed appointment IDs and doctor assignments.
-- Patient names, dates and statuses were not recovered.
INSERT INTO appointments
(id, patient_name, doctor_name, appointment_date, status)
VALUES
(1, NULL, 'Dr. Irfan Ahmad', NULL, NULL),
(2, NULL, 'Dr. Haroon Bashir', NULL, NULL),
(3, NULL, 'Dr. Imran Khan', NULL, NULL),
(4, NULL, 'Dr. Tajjamul Khan', NULL, NULL),
(5, NULL, 'Dr. Mubashir Bashir', NULL, NULL);

-- Reset sequences after explicit ID insertion.
SELECT setval(pg_get_serial_sequence('departments', 'id'), 5, true);
SELECT setval(pg_get_serial_sequence('beds', 'id'), 5, true);
SELECT setval(pg_get_serial_sequence('patients', 'id'), 5, true);
SELECT setval(pg_get_serial_sequence('staff', 'id'), 5, true);
SELECT setval(pg_get_serial_sequence('appointments', 'id'), 5, true);

COMMIT;
