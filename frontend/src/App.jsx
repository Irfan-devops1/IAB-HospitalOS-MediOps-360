import { useEffect, useState } from "react";
import {
  Activity, BedDouble, Bell, CalendarDays, CheckCircle2,
  ChevronDown, Clock3, ClipboardList, HeartPulse, LayoutDashboard,
  LogOut, Menu, Search, Settings, ShieldAlert, Stethoscope,
  Users, UserRound, X, TrendingUp, ArrowUpRight, MoreHorizontal,
  Building2, Ambulance, CircleDot, BarChart3
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from "recharts";
import "./App.css";

const admissionData = [
  { day: "Mon", patients: 42, discharges: 28 },
  { day: "Tue", patients: 56, discharges: 35 },
  { day: "Wed", patients: 48, discharges: 31 },
  { day: "Thu", patients: 71, discharges: 43 },
  { day: "Fri", patients: 63, discharges: 39 },
  { day: "Sat", patients: 82, discharges: 52 },
  { day: "Sun", patients: 68, discharges: 44 },
];

const departments = [
  { name: "Cardiology", patients: 42, capacity: 80, color: "blue" },
  { name: "Neurology", patients: 28, capacity: 60, color: "purple" },
  { name: "Orthopedics", patients: 35, capacity: 70, color: "green" },
  { name: "Emergency", patients: 18, capacity: 40, color: "orange" },
];

const appointments = [
  { name: "Aarav Sharma", id: "PAT-1042", department: "Cardiology", time: "09:30 AM", status: "Checked in", initials: "AS", color: "blue" },
  { name: "Priya Verma", id: "PAT-1038", department: "Neurology", time: "10:15 AM", status: "Waiting", initials: "PV", color: "pink" },
  { name: "Rahul Mehta", id: "PAT-1035", department: "Orthopedics", time: "11:00 AM", status: "Confirmed", initials: "RM", color: "green" },
  { name: "Sara Khan", id: "PAT-1029", department: "Pediatrics", time: "11:45 AM", status: "Confirmed", initials: "SK", color: "purple" },
];

const activities = [
  { icon: UserRound, color: "blue", title: "New patient registered", detail: "PAT-1048 · General Medicine", time: "5 min ago" },
  { icon: BedDouble, color: "green", title: "Bed allocated", detail: "ICU · Bed 04", time: "18 min ago" },
  { icon: Ambulance, color: "orange", title: "Emergency admission", detail: "ER · Case EM-208", time: "32 min ago" },
];

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Patients", icon: Users },
  { label: "Appointments", icon: CalendarDays },
  { label: "Bed Management", icon: BedDouble },
  { label: "Emergency", icon: ShieldAlert },
  { label: "Departments", icon: Building2 },
  { label: "Staff & Tasks", icon: ClipboardList },
  { label: "Reports & Analytics", icon: BarChart3 },
];

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardEmergencyStats, setDashboardEmergencyStats] = useState(null);
  const [dashboardError, setDashboardError] = useState("");
  const [patients, setPatients] = useState([]);
  const [patientStatusFilter, setPatientStatusFilter] = useState("All");
  const [patientsLoading, setPatientsLoading] = useState(false);
  const [patientsError, setPatientsError] = useState("");
  const [dischargingPatient, setDischargingPatient] = useState(null);
  const [dischargeMessage, setDischargeMessage] = useState("");
  const [dischargeError, setDischargeError] = useState("");
  const [appointmentRecords, setAppointmentRecords] = useState([]);
  const [beds, setBeds] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(false);
  const [departmentsError, setDepartmentsError] = useState("");
  const [staffRecords, setStaffRecords] = useState([]);
  const [taskRecords, setTaskRecords] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffError, setStaffError] = useState("");
  const [reports, setReports] = useState(null);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState("");

  const [emergencies, setEmergencies] = useState([]);
  const [emergencyStats, setEmergencyStats] = useState({});
  const [emergencyLoading, setEmergencyLoading] = useState(false);
  const [emergencyError, setEmergencyError] = useState("");
  const [showEmergencyForm, setShowEmergencyForm] = useState(false);
  const [emergencySaving, setEmergencySaving] = useState(false);
  const [emergencyForm, setEmergencyForm] = useState({
    case_number: "",
    emergency_type: "",
    severity: "High",
    assigned_doctor: "",
    notes: ""
  });

  useEffect(() => {
    if (activePage !== "Overview") return;

    const fetchDashboard = async () => {
      try {
        setDashboardError("");

        const [dashboardResponse, emergencyResponse] = await Promise.all([
          fetch(`/api/dashboard?nocache=${Date.now()}`, { cache: "no-store" }),
          fetch(`/api/emergencies/stats?nocache=${Date.now()}`, { cache: "no-store" })
        ]);

        if (!dashboardResponse.ok || !emergencyResponse.ok) {
          throw new Error("Unable to load live dashboard data");
        }

        const [dashboard, emergencyStats] = await Promise.all([
          dashboardResponse.json(),
          emergencyResponse.json()
        ]);

        setDashboardData(dashboard);
        setDashboardEmergencyStats(emergencyStats);
      } catch (error) {
        setDashboardError(error.message);
      }
    };

    fetchDashboard();
  }, [activePage]);

  useEffect(() => {
    if (activePage !== "Patients") return;

    const fetchPatients = async () => {
      try {
        setPatientsLoading(true);
        setPatientsError("");

        const response = await fetch(`/api/patients?nocache=${Date.now()}`, {
         cache: "no-store",
      });
        if (!response.ok) {
          throw new Error("Unable to load patients");
        }

        const data = await response.json();
        setPatients(data);
      } catch (error) {
        setPatientsError(error.message);
      } finally {
        setPatientsLoading(false);
      }
    };

    fetchPatients();
  }, [activePage]);

  useEffect(() => {
    if (activePage !== "Emergency") return;

    const fetchEmergencies = async () => {
      try {
        setEmergencyLoading(true);
        setEmergencyError("");

        const [casesResponse, statsResponse] = await Promise.all([
          fetch("/api/emergencies"),
          fetch("/api/emergencies/stats")
        ]);

        if (!casesResponse.ok || !statsResponse.ok) {
          throw new Error("Unable to load emergency data");
        }

        const [cases, stats] = await Promise.all([
          casesResponse.json(),
          statsResponse.json()
        ]);

        setEmergencies(cases);
        setEmergencyStats(stats);
      } catch (error) {
        setEmergencyError(error.message);
      } finally {
        setEmergencyLoading(false);
      }
    };

    fetchEmergencies();
  }, [activePage]);

  useEffect(() => {
    const fetchPageData = async () => {
      try {
        if (activePage === "Appointments" || activePage === "Overview") {
          const response = await fetch(`/api/appointments?nocache=${Date.now()}`, {
            cache: "no-store",
          });
          if (!response.ok) throw new Error("Unable to load appointments");
          setAppointmentRecords(await response.json());
        }

        if (activePage === "Bed Management") {
          const response = await fetch("/api/beds");
          if (!response.ok) throw new Error("Unable to load beds");
          setBeds(await response.json());
        }

        if (activePage === "Departments") {
          setDepartmentsLoading(true);
          setDepartmentsError("");

          try {
            const response = await fetch(
              `/api/departments?nocache=${Date.now()}`,
              { cache: "no-store" }
            );

            if (!response.ok) {
              throw new Error("Unable to load departments");
            }

            setDepartments(await response.json());
          } catch (error) {
            setDepartmentsError(error.message);
          } finally {
            setDepartmentsLoading(false);
          }
        }
      } catch (error) {
        console.error("Page data error:", error);
      }
    };

    fetchPageData();
  }, [activePage]);


  useEffect(() => {
    if (activePage !== "Staff & Tasks") return;

    const fetchStaffAndTasks = async () => {
      try {
        setStaffLoading(true);
        setStaffError("");

        const [staffResponse, tasksResponse] = await Promise.all([
          fetch("/api/staff", { cache: "no-store" }),
          fetch("/api/tasks", { cache: "no-store" })
        ]);

        if (!staffResponse.ok || !tasksResponse.ok) {
          throw new Error("Unable to load staff and task records");
        }

        const [staffData, tasksData] = await Promise.all([
          staffResponse.json(),
          tasksResponse.json()
        ]);

        setStaffRecords(staffData);
        setTaskRecords(tasksData);
      } catch (error) {
        setStaffError(error.message);
      } finally {
        setStaffLoading(false);
      }
    };

    fetchStaffAndTasks();
  }, [activePage]);


  useEffect(() => {
    if (activePage !== "Reports & Analytics") return;

    const fetchReports = async () => {
      try {
        setReportsLoading(true);
        setReportsError("");

        const response = await fetch(`/api/reports?nocache=${Date.now()}`, {
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error("Unable to load reports");
        }

        setReports(await response.json());
      } catch (error) {
        setReportsError(error.message);
      } finally {
        setReportsLoading(false);
      }
    };

    fetchReports();
  }, [activePage]);


  const handleDischarge = async (patient) => {
    const confirmed = window.confirm(
      `Are you sure you want to discharge ${patient.full_name}? Their assigned bed will be released.`
    );

    if (!confirmed) return;

    try {
      setDischargingPatient(patient.id);
      setDischargeMessage("");
      setDischargeError("");

      const response = await fetch(
        `/api/patients/${patient.id}/discharge`,
        { method: "POST" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to discharge patient");
      }

      setDischargeMessage(`${patient.full_name} discharged successfully.`);

      const patientsResponse = await fetch(
        `/api/patients?nocache=${Date.now()}`,
        { cache: "no-store" }
      );

      if (!patientsResponse.ok) {
        throw new Error("Patient list refresh failed");
      }

      setPatients(await patientsResponse.json());

      const dashboardResponse = await fetch(
        `/api/dashboard?nocache=${Date.now()}`,
        { cache: "no-store" }
      );

      if (dashboardResponse.ok) {
        setDashboardData(await dashboardResponse.json());
      }
    } catch (error) {
      setDischargeError(error.message);
    } finally {
      setDischargingPatient(null);
    }
  };

  const visibleAppointments = appointmentRecords
    .filter((item) =>
      new Date(item.appointment_date).toDateString() === new Date().toDateString()
    )
    .filter((item) =>
      `${item.patient_name} ${item.doctor_name} ${item.department}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  const visiblePatients = patients.filter((patient) => {
    const matchesSearch =
      `${patient.full_name} ${patient.patient_code} ${patient.address || ""} ${patient.department || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      patientStatusFilter === "All" ||
      patient.status === patientStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const visibleAppointmentRecords = appointmentRecords.filter((item) =>
    `${item.patient_name} ${item.doctor_name} ${item.department} ${item.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const visibleBeds = beds.filter((bed) =>
    `${bed.bed_number} ${bed.department} ${bed.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const visibleDepartments = departments.filter((department) =>
    department.name.toLowerCase().includes(search.toLowerCase())
  );
  const visibleStaff = staffRecords.filter((member) =>
    `${member.full_name} ${member.employee_code} ${member.role} ${member.department_name} ${member.shift} ${member.employment_status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const visibleTasks = taskRecords.filter((task) =>
    `${task.title} ${task.assigned_staff} ${task.department_name} ${task.priority} ${task.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );


  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><HeartPulse size={24} /></div>
          <div>
            <div className="brand-name">IAB <span>Hospital</span></div>
            <div className="brand-caption">MULTISPECIALITY · SRINAGAR</div>
          </div>
          <button className="mobile-close" onClick={() => setMenuOpen(false)}><X size={19} /></button>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-menu">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${activePage === label ? "active" : ""}`}
              onClick={() => { setActivePage(label); setMenuOpen(false); }}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === "Emergency" && <span className="nav-alert">3</span>}
            </button>
          ))}
        </nav>

        <div className="nav-label management-label">MANAGEMENT</div>
        <nav className="nav-menu">
          <button className="nav-item" onClick={() => setActivePage("Settings")}><Settings size={18} /><span>Settings</span></button>
        </nav>

        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon"><Stethoscope size={18} /></div>
            <strong>IAB Multispeciality Hospital</strong>
            <p>Srinagar, Jammu and Kashmir</p>
            <span>MEDIOPS 360 · HOSPITAL PLATFORM</span>
          </div>
          <div className="profile">
            <div className="profile-avatar">AD</div>
            <div className="profile-info"><strong>Admin User</strong><span>Hospital Administrator</span></div>
            <button className="icon-button"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      {menuOpen && <button className="mobile-overlay" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
            <div className="breadcrumb">Workspace <span>/</span> <strong>{activePage}</strong></div>
          </div>
          <div className="topbar-right">
            <div className="system-status"><span className="status-dot" /> All systems operational</div>
            <button className="icon-button notification-button"><Bell size={19} /><i /></button>
            <div className="topbar-divider" />
            <div className="user-menu">
              <div className="profile-avatar small-avatar">AD</div>
              <div className="profile-info"><strong>Admin User</strong><span>Administrator</span></div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> HOSPITAL COMMAND CENTER · SRINAGAR</div>
              <h1>{activePage === "Overview" ? "Hospital Overview" : activePage}</h1>
              <p>Monitor hospital activity and coordinate daily operations.</p>
            </div>
            <div className="welcome-actions">
              <div className="date-chip"><CalendarDays size={16} /> {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
              <button className="primary-button"><ClipboardList size={16} /> Daily Report</button>
            </div>
          </section>

          {activePage === "Patients" ? (
            <section className="panel patient-directory-panel">
              <div className="panel-header">
                <div>
                  <h2>Patient Directory</h2>
                  <p>Patient records loaded from the MediOps 360 database</p>
                </div>
                <span className="appointment-count">{patients.length} patients</span>
              </div>

              <div className="table-tools">
                <div className="search-box">
                  <Search size={16} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search name, ID, address or department..."
                  />
                </div>

                <select
                  className="patient-status-filter"
                  value={patientStatusFilter}
                  onChange={(event) => setPatientStatusFilter(event.target.value)}
                >
                  <option value="All">All Patients</option>
                  <option value="Admitted">Admitted</option>
                  <option value="Discharged">Discharged</option>
                </select>

                <span className="appointment-count">{visiblePatients.length} results</span>
              </div>

              {dischargeMessage && (
                <div className="discharge-success">{dischargeMessage}</div>
              )}

              {dischargeError && (
                <div className="discharge-error">{dischargeError}</div>
              )}

              {patientsLoading ? (
                <div className="empty-state">Loading patient records...</div>
              ) : patientsError ? (
                <div className="empty-state">{patientsError}</div>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>PATIENT</th>
                        <th>ADDRESS</th>
                        <th>DEPARTMENT</th>
                        <th>BED</th>

                        <th>STATUS</th>
		        <th>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visiblePatients.map((patient, index) => {
                        const initials = patient.full_name
                          .split(/\s+/)
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase();

                        const avatarColors = ["blue", "pink", "green", "purple"];
                        const statusClass = (patient.status || "unknown")
                          .toLowerCase()
                          .replace(/\s+/g, "-");

                        return (
                          <tr key={patient.id}>
                            <td>
                              <div className="patient-cell">
                                <div className={`patient-avatar ${avatarColors[index % avatarColors.length]}`}>
                                  {initials}
                                </div>
                                <div>
                                  <strong>{patient.full_name}</strong>
                                  <span>{patient.patient_code}</span>
                                </div>
                              </div>
                            </td>
                            <td className="patient-address">
                              {patient.address || "Not provided"}
                            </td>
                            <td>{patient.department || "—"}</td>
                            <td>{patient.bed_number || "—"}</td>
                            <td>
                              <span className={`status-pill ${statusClass}`}>
                                <i />{patient.status || "Unknown"}
                              </span>
                            </td>
                            <td>
                              {patient.status === "Admitted" && (
                                <button
                                  className="discharge-button"
                                  onClick={() => handleDischarge(patient)}
                                  disabled={dischargingPatient === patient.id}
                                >
                                  {dischargingPatient === patient.id
                                    ? "Discharging..."
                                    : "Discharge"}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}

                      {visiblePatients.length === 0 && (
                        <tr>
                          <td colSpan="5" className="empty-state">
                            No matching patient records found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : activePage === "Appointments" ? (
            <section className="panel patient-directory-panel">
              <div className="panel-header">
                <div>
                  <h2>Appointment Management</h2>
                  <p>Appointments loaded from the MediOps 360 database</p>
                </div>
                <span className="appointment-count">{appointmentRecords.length} appointments</span>
              </div>

              <div className="table-tools">
                <div className="search-box">
                  <Search size={16} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search patient, doctor or department..."
                  />
                </div>
                <span className="appointment-count">{visibleAppointmentRecords.length} results</span>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>PATIENT</th>
                      <th>DOCTOR</th>
                      <th>DEPARTMENT</th>
                      <th>DATE & TIME</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleAppointmentRecords.map((item) => (
                      <tr key={item.id}>
                        <td>{item.patient_name}</td>
                        <td>{item.doctor_name}</td>
                        <td>{item.department}</td>
                        <td>{new Date(item.appointment_date).toLocaleString()}</td>
                        <td>
                          <span className={`status-pill ${item.status.toLowerCase().replace(/\s+/g, "-")}`}>
                            <i />{item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {visibleAppointmentRecords.length === 0 && (
                      <tr><td colSpan="5" className="empty-state">No matching appointments found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ) : activePage === "Bed Management" ? (
            <section className="panel patient-directory-panel">
              <div className="panel-header">
                <div>
                  <h2>Bed Management</h2>
                  <p>Hospital bed availability loaded from the database</p>
                </div>
                <span className="appointment-count">{beds.length} total beds</span>
              </div>

              <div className="table-tools">
                <div className="search-box">
                  <Search size={16} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search bed number, department or status..."
                  />
                </div>
                <span className="appointment-count">{visibleBeds.length} results</span>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>BED NUMBER</th>
                      <th>DEPARTMENT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleBeds.map((bed) => (
                      <tr key={bed.id}>
                        <td><strong>{bed.bed_number}</strong></td>
                        <td>{bed.department}</td>
                        <td>
                          <span className={`status-pill ${bed.status.toLowerCase().replace(/\s+/g, "-")}`}>
                            <i />{bed.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {visibleBeds.length === 0 && (
                      <tr><td colSpan="3" className="empty-state">No matching beds found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ) : activePage === "Emergency" ? (
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top"><span>Total Cases</span><div className="stat-icon blue-bg"><Activity size={19} /></div></div>
                  <div className="stat-value">{emergencyStats.total || 0}</div>
                  <div className="stat-footer"><span>All recorded cases</span></div>
                  <div className="stat-accent blue-accent" />
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Critical Cases</span><div className="stat-icon orange-bg"><ShieldAlert size={19} /></div></div>
                  <div className="stat-value">{emergencyStats.critical || 0}</div>
                  <div className="stat-footer"><span>Require immediate attention</span></div>
                  <div className="stat-accent orange-accent" />
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Waiting</span><div className="stat-icon purple-bg"><Clock3 size={19} /></div></div>
                  <div className="stat-value">{emergencyStats.waiting || 0}</div>
                  <div className="stat-footer"><span>Awaiting response</span></div>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>In Progress</span><div className="stat-icon green-bg"><Activity size={19} /></div></div>
                  <div className="stat-value">{emergencyStats.in_progress || 0}</div>
                  <div className="stat-footer"><span>Currently being handled</span></div>
                </div>
              </section>

              <section className="panel patient-directory-panel">
                <div className="panel-header">
                  <div>
                    <h2>Emergency Case Register</h2>
                    <p>Live emergency cases from the MediOps 360 database</p>
                  </div>
                  <span className="appointment-count">{emergencies.length} total cases</span>
                </div>

                <div className="table-tools">
                  <div className="search-box">
                    <Search size={16} />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search case, type, doctor or status..."
                    />
                  </div>
                  <span className="appointment-count">
                    {emergencies.filter((item) =>
                      [item.case_number, item.emergency_type, item.assigned_doctor, item.severity, item.response_status, item.patient_name]
                        .some((value) => String(value || "").toLowerCase().includes(search.toLowerCase()))
                    ).length} results
                  </span>
                </div>

                {emergencyLoading ? (
                  <div className="empty-state">Loading emergency cases...</div>
                ) : emergencyError ? (
                  <div className="empty-state">{emergencyError}</div>
                ) : (
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>CASE NUMBER</th>
                          <th>EMERGENCY TYPE</th>
                          <th>SEVERITY</th>
                          <th>PATIENT</th>
                          <th>ASSIGNED DOCTOR</th>
                          <th>REPORTED AT</th>
                          <th>RESPONSE STATUS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {emergencies
                          .filter((item) =>
                            [item.case_number, item.emergency_type, item.assigned_doctor, item.severity, item.response_status, item.patient_name]
                              .some((value) => String(value || "").toLowerCase().includes(search.toLowerCase()))
                          )
                          .map((item) => (
                            <tr key={item.id}>
                              <td><strong>{item.case_number}</strong></td>
                              <td>{item.emergency_type}</td>
                              <td>
                                <span className={`status-pill ${String(item.severity || "").toLowerCase()}`}>
                                  <i />{item.severity}
                                </span>
                              </td>
                              <td>{item.patient_name || "Walk-in / Unknown"}</td>
                              <td>{item.assigned_doctor || "Unassigned"}</td>
                              <td>{item.reported_at ? new Date(item.reported_at).toLocaleString() : "—"}</td>
                              <td>
                                <span className={`status-pill ${String(item.response_status || "").toLowerCase().replace(/\s+/g, "-")}`}>
                                  <i />{item.response_status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        {emergencies.length === 0 && (
                          <tr><td colSpan="7" className="empty-state">No emergency cases recorded yet.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          ) : activePage === "Departments" ? (
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top"><span>Total Departments</span><div className="stat-icon blue-bg"><Building2 size={19} /></div></div>
                  <div className="stat-value">{departments.length}</div>
                  <div className="stat-footer"><span>Hospital units</span><span>Registered</span></div>
                  <div className="stat-accent blue-accent" />
                </div>

                <div className="stat-card">
                  <div className="stat-top"><span>Total Bed Capacity</span><div className="stat-icon purple-bg"><BedDouble size={19} /></div></div>
                  <div className="stat-value">{departments.reduce((sum, item) => sum + Number(item.total_beds || 0), 0)}</div>
                  <div className="stat-footer"><span>Across all departments</span></div>
                  <div className="stat-accent blue-accent" />
                </div>

                <div className="stat-card">
                  <div className="stat-top"><span>Occupied Beds</span><div className="stat-icon orange-bg"><Users size={19} /></div></div>
                  <div className="stat-value">{departments.reduce((sum, item) => sum + Number(item.occupied_beds || 0), 0)}</div>
                  <div className="stat-footer"><span>Currently occupied</span></div>
                  <div className="stat-accent orange-accent" />
                </div>

                <div className="stat-card">
                  <div className="stat-top"><span>Available Beds</span><div className="stat-icon green-bg"><BedDouble size={19} /></div></div>
                  <div className="stat-value">{departments.reduce((sum, item) => sum + Number(item.available_beds || 0), 0)}</div>
                  <div className="stat-footer"><span>Ready for admission</span></div>
                  <div className="stat-accent green-accent" />
                </div>
              </section>

              <section className="panel patient-directory-panel">
                <div className="panel-header">
                  <div>
                    <h2>Department Directory</h2>
                    <p>Department capacity, bed occupancy and patient statistics</p>
                  </div>
                  <span className="appointment-count">{visibleDepartments.length} departments</span>
                </div>

                <div className="table-tools">
                  <div className="search-box">
                    <Search size={16} />
                    <input
                      type="text"
                      placeholder="Search departments..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>

                {departmentsLoading ? (
                  <div className="empty-state">Loading departments...</div>
                ) : departmentsError ? (
                  <div className="empty-state">{departmentsError}</div>
                ) : (
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Department</th>
                          <th>Bed Capacity</th>
                          <th>Registered Beds</th>
                          <th>Occupied</th>
                          <th>Available</th>
                          <th>Maintenance</th>
                          <th>Total Patients</th>
                          <th>Admitted</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleDepartments.map((department) => (
                          <tr key={department.id}>
                            <td><strong>{department.name}</strong></td>
                            <td>{department.total_beds}</td>
                            <td>{department.registered_beds}</td>
                            <td><span className="status-pill occupied"><i />{department.occupied_beds}</span></td>
                            <td><span className="status-pill available"><i />{department.available_beds}</span></td>
                            <td>{department.maintenance_beds}</td>
                            <td>{department.total_patients}</td>
                            <td>{department.admitted_patients}</td>
                          </tr>
                        ))}
                        {visibleDepartments.length === 0 && (
                          <tr><td colSpan="8" className="empty-state">No departments found.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          ) : activePage === "Staff & Tasks" ? (
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top"><span>Total Staff</span><div className="stat-icon blue-bg"><Users size={19} /></div></div>
                  <div className="stat-value">{staffRecords.length}</div>
                  <div className="stat-footer"><span>Registered employees</span></div>
                  <div className="stat-accent blue-accent" />
                </div>

                <div className="stat-card">
                  <div className="stat-top"><span>Doctors</span><div className="stat-icon purple-bg"><Stethoscope size={19} /></div></div>
                  <div className="stat-value">{staffRecords.filter((member) => member.role === "Doctor").length}</div>
                  <div className="stat-footer"><span>Medical professionals</span></div>
                  <div className="stat-accent blue-accent" />
                </div>

                <div className="stat-card">
                  <div className="stat-top"><span>Nurses</span><div className="stat-icon green-bg"><HeartPulse size={19} /></div></div>
                  <div className="stat-value">{staffRecords.filter((member) => member.role === "Nurse").length}</div>
                  <div className="stat-footer"><span>Nursing team</span></div>
                  <div className="stat-accent green-accent" />
                </div>

                <div className="stat-card">
                  <div className="stat-top"><span>Active Tasks</span><div className="stat-icon orange-bg"><ClipboardList size={19} /></div></div>
                  <div className="stat-value">{taskRecords.filter((task) => task.status === "Pending" || task.status === "In Progress").length}</div>
                  <div className="stat-footer"><span>Pending or in progress</span></div>
                  <div className="stat-accent orange-accent" />
                </div>
              </section>

              {staffLoading ? (
                <div className="panel empty-state">Loading staff and tasks...</div>
              ) : staffError ? (
                <div className="panel empty-state">{staffError}</div>
              ) : (
                <>
                  <section className="panel patient-directory-panel">
                    <div className="panel-header">
                      <div>
                        <h2>Staff Directory</h2>
                        <p>Hospital employees, roles and department assignments</p>
                      </div>
                      <span className="appointment-count">{visibleStaff.length} staff members</span>
                    </div>

                    <div className="table-tools">
                      <div className="search-box">
                        <Search size={16} />
                        <input
                          type="text"
                          placeholder="Search staff and tasks..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="table-scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>Employee</th>
                            <th>Employee ID</th>
                            <th>Role</th>
                            <th>Department</th>
                            <th>Shift</th>
                            <th>Employment Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {visibleStaff.map((member) => (
                            <tr key={member.id}>
                              <td><strong>{member.full_name}</strong></td>
                              <td>{member.employee_code}</td>
                              <td>{member.role}</td>
                              <td>{member.department_name || "Unassigned"}</td>
                              <td>{member.shift}</td>
                              <td>
                                <span className={`status-pill ${member.employment_status.toLowerCase().replace(/\s+/g, "-")}`}>
                                  <i />{member.employment_status}
                                </span>
                              </td>
                            </tr>
                          ))}
                          {visibleStaff.length === 0 && (
                            <tr><td colSpan="6" className="empty-state">No staff members found.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>

                  <section className="panel patient-directory-panel">
                    <div className="panel-header">
                      <div>
                        <h2>Task Management</h2>
                        <p>Assigned responsibilities, priorities and completion status</p>
                      </div>
                      <span className="appointment-count">{visibleTasks.length} tasks</span>
                    </div>

                    <div className="table-scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>Task</th>
                            <th>Assigned To</th>
                            <th>Department</th>
                            <th>Priority</th>
                            <th>Status</th>
                            <th>Due Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {visibleTasks.map((task) => (
                            <tr key={task.id}>
                              <td>
                                <strong>{task.title}</strong>
                                <div className="table-subtext">{task.description}</div>
                              </td>
                              <td>{task.assigned_staff || "Unassigned"}</td>
                              <td>{task.department_name || "Unassigned"}</td>
                              <td>
                                <span className={`status-pill ${task.priority.toLowerCase()}`}>
                                  <i />{task.priority}
                                </span>
                              </td>
                              <td>
                                <span className={`status-pill ${task.status.toLowerCase().replace(/\s+/g, "-")}`}>
                                  <i />{task.status}
                                </span>
                              </td>
                              <td>{task.due_date ? new Date(task.due_date).toLocaleDateString() : "Not set"}</td>
                            </tr>
                          ))}
                          {visibleTasks.length === 0 && (
                            <tr><td colSpan="6" className="empty-state">No tasks found.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              )}
            </>
          ) : activePage === "Reports & Analytics" ? (
            <>
              {reportsLoading ? (
                <div className="panel empty-state">Loading hospital reports...</div>
              ) : reportsError ? (
                <div className="panel empty-state">{reportsError}</div>
              ) : reports ? (
                <>
                  <section className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-top"><span>Total Patients</span><div className="stat-icon blue-bg"><Users size={19} /></div></div>
                      <div className="stat-value">{Number(reports.patients.total)}</div>
                      <div className="stat-footer"><span>{Number(reports.patients.admitted)} admitted</span><span>{Number(reports.patients.discharged)} discharged</span></div>
                      <div className="stat-accent blue-accent" />
                    </div>

                    <div className="stat-card">
                      <div className="stat-top"><span>Bed Occupancy</span><div className="stat-icon purple-bg"><BedDouble size={19} /></div></div>
                      <div className="stat-value">
                        {Number(reports.beds.total) > 0
                          ? `${Math.round(Number(reports.beds.occupied) / Number(reports.beds.total) * 100)}%`
                          : "0%"}
                      </div>
                      <div className="stat-footer"><span>{Number(reports.beds.occupied)} occupied</span><span>{Number(reports.beds.available)} available</span></div>
                      <div className="stat-accent blue-accent" />
                    </div>

                    <div className="stat-card">
                      <div className="stat-top"><span>Appointments</span><div className="stat-icon green-bg"><CalendarDays size={19} /></div></div>
                      <div className="stat-value">{Number(reports.appointments.total)}</div>
                      <div className="stat-footer"><span>{Number(reports.appointments.scheduled)} scheduled</span><span>{Number(reports.appointments.completed)} completed</span></div>
                      <div className="stat-accent green-accent" />
                    </div>

                    <div className="stat-card">
                      <div className="stat-top"><span>Active Emergencies</span><div className="stat-icon orange-bg"><ShieldAlert size={19} /></div></div>
                      <div className="stat-value">{Number(reports.emergencies.waiting) + Number(reports.emergencies.in_progress)}</div>
                      <div className="stat-footer"><span>{Number(reports.emergencies.critical)} critical</span><span>{Number(reports.emergencies.resolved)} resolved</span></div>
                      <div className="stat-accent orange-accent" />
                    </div>
                  </section>

                  <section className="reports-grid">
                    <div className="panel">
                      <div className="panel-header">
                        <div><h2>Monthly Patient Registrations</h2><p>Patient registrations over the last six months</p></div>
                      </div>
                      <div className="report-chart">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={(reports.monthly_patients || []).map(item => ({ ...item, total: Number(item.total) }))}>
                            <defs>
                              <linearGradient id="reportPatientFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#4779ed" stopOpacity={0.25} />
                                <stop offset="95%" stopColor="#4779ed" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid stroke="#edf0f5" strokeDasharray="4 4" vertical={false} />
                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8a94a6", fontSize: 11 }} />
                            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8a94a6", fontSize: 11 }} />
                            <Tooltip />
                            <Area type="monotone" dataKey="total" name="Patients" stroke="#4779ed" strokeWidth={2.5} fill="url(#reportPatientFill)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="panel">
                      <div className="panel-header">
                        <div><h2>Department Performance</h2><p>Admitted patients and occupied beds</p></div>
                      </div>
                      <div className="report-chart">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={(reports.departments || []).map(item => ({
                            ...item,
                            admitted: Number(item.admitted_patients),
                            occupied: Number(item.occupied_beds)
                          }))} margin={{ top: 8, right: 8, left: -18, bottom: 5 }}>
                            <CartesianGrid stroke="#edf0f5" strokeDasharray="4 4" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#8a94a6", fontSize: 10 }} />
                            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8a94a6", fontSize: 11 }} />
                            <Tooltip />
                            <Bar dataKey="admitted" name="Admitted patients" fill="#4779ed" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="occupied" name="Occupied beds" fill="#18b88a" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </section>

                  <section className="reports-grid">
                    <div className="panel">
                      <div className="panel-header">
                        <div><h2>Staff Overview</h2><p>Current workforce status</p></div>
                      </div>
                      <div className="report-metrics">
                        <div><span>Total Staff</span><strong>{Number(reports.staff.total)}</strong></div>
                        <div><span>Active</span><strong>{Number(reports.staff.active)}</strong></div>
                        <div><span>On Leave</span><strong>{Number(reports.staff.on_leave)}</strong></div>
                        <div><span>Inactive</span><strong>{Number(reports.staff.inactive)}</strong></div>
                      </div>
                    </div>

                    <div className="panel">
                      <div className="panel-header">
                        <div><h2>Task Summary</h2><p>Workforce task status distribution</p></div>
                      </div>
                      <div className="report-metrics">
                        <div><span>Total Tasks</span><strong>{Number(reports.tasks.total)}</strong></div>
                        <div><span>Pending</span><strong>{Number(reports.tasks.pending)}</strong></div>
                        <div><span>In Progress</span><strong>{Number(reports.tasks.in_progress)}</strong></div>
                        <div><span>Completed</span><strong>{Number(reports.tasks.completed)}</strong></div>
                      </div>
                    </div>
                  </section>

                  <section className="panel patient-directory-panel">
                    <div className="panel-header">
                      <div><h2>Department Capacity Report</h2><p>Registered beds, occupied beds and admitted patients</p></div>
                      <span className="appointment-count">{reports.departments.length} departments</span>
                    </div>
                    <div className="table-scroll">
                      <table>
                        <thead><tr><th>Department</th><th>Planned Capacity</th><th>Registered Beds</th><th>Occupied Beds</th><th>Admitted Patients</th></tr></thead>
                        <tbody>
                          {reports.departments.map(department => (
                            <tr key={department.id}>
                              <td><strong>{department.name}</strong></td>
                              <td>{Number(department.total_beds)}</td>
                              <td>{Number(department.registered_beds)}</td>
                              <td>{Number(department.occupied_beds)}</td>
                              <td>{Number(department.admitted_patients)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                  <div className="report-updated">Report generated: {new Date(reports.generated_at).toLocaleString()}</div>
                </>
              ) : (
                <div className="panel empty-state">No report data available.</div>
              )}
            </>
          ) : (
            <>
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top"><span>Total Patients</span><div className="stat-icon blue-bg"><Users size={19} /></div></div>
              <div className="stat-value">{dashboardData ? Number(dashboardData.patients.total) : "--"}</div>
              <div className="stat-footer"><span>{dashboardData ? `${Number(dashboardData.patients.admitted)} admitted` : "Loading..."}</span><span>{dashboardError || "Live database data"}</span></div>
              <div className="stat-accent blue-accent" />
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Occupied Beds</span><div className="stat-icon purple-bg"><BedDouble size={19} /></div></div>
              <div className="stat-value">{dashboardData ? <>{Number(dashboardData.beds.occupied)} <small>/ {Number(dashboardData.beds.total)}</small></> : "--"}</div>
              <div className="stat-footer"><span>{dashboardData && Number(dashboardData.beds.total) > 0 ? `${Math.round(Number(dashboardData.beds.occupied) / Number(dashboardData.beds.total) * 100)}% occupancy` : "Loading..."}</span><span>{dashboardData ? `${Number(dashboardData.beds.available)} available` : ""}</span></div>
              <div className="mini-progress"><span style={{ width: `${dashboardData && Number(dashboardData.beds.total) > 0 ? Number(dashboardData.beds.occupied) / Number(dashboardData.beds.total) * 100 : 0}%` }} /></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Today's Appointments</span><div className="stat-icon green-bg"><CalendarDays size={19} /></div></div>
              <div className="stat-value">{dashboardData ? Number(dashboardData.appointments.total) : "--"}</div>
              <div className="stat-footer"><span>{dashboardData ? `${Number(dashboardData.appointments.scheduled)} scheduled` : "Loading..."}</span><span>today</span></div>
              <div className="stat-accent green-accent" />
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Active Emergencies</span><div className="stat-icon orange-bg"><ShieldAlert size={19} /></div></div>
              <div className="stat-value">{dashboardEmergencyStats ? Number(dashboardEmergencyStats.waiting) + Number(dashboardEmergencyStats.in_progress) : "--"}</div>
              <div className="stat-footer"><span className="trend warning"><CircleDot size={13} /> {dashboardEmergencyStats ? Number(dashboardEmergencyStats.critical) : 0} critical cases</span><span>{dashboardEmergencyStats ? `${Number(dashboardEmergencyStats.resolved)} resolved` : "Loading..."}</span></div>
              <div className="stat-accent orange-accent" />
            </div>
          </section>

          <section className="dashboard-grid">
            <div className="panel admissions-panel">
              <div className="panel-header">
                <div><h2>Patient Flow</h2><p>Admissions and discharges over the last 7 days</p></div>
                <button className="select-chip">This week <ChevronDown size={14} /></button>
              </div>
              <div className="chart-legend"><span><i className="legend-blue" /> Admissions</span></div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={(dashboardData?.patient_flow || []).map(item => ({ day: item.day, admissions: Number(item.admissions) }))} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="admissionFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4779ed" stopOpacity={0.22} /><stop offset="95%" stopColor="#4779ed" stopOpacity={0} /></linearGradient>
                    </defs>
                    <CartesianGrid stroke="#edf0f5" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#8a94a6", fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8a94a6", fontSize: 12 }} />
                    <Tooltip contentStyle={{ border: "1px solid #e8ecf2", borderRadius: 10, fontSize: 12 }} />
                    <Area type="monotone" dataKey="admissions" name="Admissions" stroke="#4779ed" strokeWidth={2.5} fill="url(#admissionFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-summary">
                <div><span>Admissions (7 days)</span><strong>{(dashboardData?.patient_flow || []).reduce((sum, item) => sum + Number(item.admissions), 0)}</strong></div>
                <div><span>Discharges</span><strong>Not tracked</strong></div>
                <div><span>Net patient flow</span><strong className="blue-text">—</strong></div>
              </div>
            </div>

            <div className="panel occupancy-panel">
              <div className="panel-header"><div><h2>Bed Occupancy</h2><p>Current hospital capacity</p></div><button className="more-button"><MoreHorizontal size={20} /></button></div>
              <div className="occupancy-center">
                <div className="donut">
                  <svg viewBox="0 0 160 160">
                    <circle cx="80" cy="80" r="65" className="donut-track" />
                    <circle cx="80" cy="80" r="65" className="donut-value" />
                  </svg>
                  <div className="donut-label">
                    <strong>{dashboardData && Number(dashboardData.beds.total) > 0
                      ? `${(Number(dashboardData.beds.occupied) / Number(dashboardData.beds.total) * 100).toFixed(1)}%`
                      : "--"}</strong>
                    <span>Occupied</span>
                  </div>
                </div>
              </div>
              <div className="bed-legend">
                <div><span className="legend-square occupied" /> <span>Occupied beds</span><strong>{dashboardData ? Number(dashboardData.beds.occupied) : "--"}</strong></div>
                <div><span className="legend-square available" /> <span>Available beds</span><strong>{dashboardData ? Number(dashboardData.beds.available) : "--"}</strong></div>
                <div><span className="legend-square maintenance" /> <span>Maintenance</span><strong>{dashboardData ? Number(dashboardData.beds.maintenance) : "--"}</strong></div>
              </div>
              <button className="text-link" onClick={() => setActivePage("Bed Management")}>View bed management <ArrowUpRight size={15} /></button>
            </div>
          </section>

          <section className="lower-grid">
            <div className="panel appointments-panel">
              <div className="panel-header">
                <div><h2>Today's Appointments</h2><p>Upcoming patient visits and schedules</p></div>
                <button className="text-link" onClick={() => setActivePage("Appointments")}>View all <ArrowUpRight size={15} /></button>
              </div>
              <div className="table-tools">
                <div className="search-box"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patients..." /></div>
                <span className="appointment-count">{visibleAppointments.length} appointments</span>
              </div>
              <div className="table-scroll">
                <table>
                  <thead><tr><th>PATIENT</th><th>DEPARTMENT</th><th>TIME</th><th>STATUS</th></tr></thead>
                  <tbody>
                    {visibleAppointments.map((item, index) => {
                      const initials = item.patient_name
                        .split(/\s+/)
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase();
                      const avatarColors = ["blue", "pink", "green", "purple"];

                      return (
                        <tr key={item.id}>
                          <td>
                            <div className="patient-cell">
                              <div className={`patient-avatar ${avatarColors[index % avatarColors.length]}`}>{initials}</div>
                              <div><strong>{item.patient_name}</strong><span>Appointment #{item.id}</span></div>
                            </div>
                          </td>
                          <td>{item.department}</td>
                          <td><span className="time-cell"><Clock3 size={13} /> {new Date(item.appointment_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></td>
                          <td><span className={`status-pill ${item.status.toLowerCase().replace(/\s+/g, "-")}`}><i />{item.status}</span></td>
                        </tr>
                      );
                    })}
                    {visibleAppointments.length === 0 && <tr><td colSpan="4" className="empty-state">No appointments scheduled for today.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="panel departments-panel">
              <div className="panel-header"><div><h2>Department Activity</h2><p>Patient load by department</p></div><button className="more-button"><MoreHorizontal size={20} /></button></div>
              <div className="department-list">
                {(dashboardData?.departments || []).map((dept, index) => {
                  const registeredBeds = Number(dept.registered_beds);
                  const occupiedBeds = Number(dept.occupied_beds);
                  const occupancy = registeredBeds > 0 ? Math.round((occupiedBeds / registeredBeds) * 100) : 0;
                  const colors = ["blue", "purple", "green", "orange", "blue"];

                  return (
                    <div className="department-item" key={dept.id}>
                      <div className="department-top">
                        <strong>{dept.name}</strong>
                        <span>{Number(dept.admitted_patients)} admitted patients</span>
                      </div>
                      <div className="department-track">
                        <span className={colors[index % colors.length]} style={{ width: `${occupancy}%` }} />
                      </div>
                      <div className="department-bottom">
                        <span>Registered-bed occupancy ({occupiedBeds}/{registeredBeds})</span>
                        <span>{occupancy}%</span>
                      </div>
                    </div>
                  );
                })}
                {(!dashboardData?.departments || dashboardData.departments.length === 0) && (
                  <div className="empty-state">No department data available.</div>
                )}
              </div>
            </div>
          </section>

          <section className="panel activity-panel">
            <div className="panel-header"><div><h2>Recent Hospital Activity</h2><p>Latest operational updates across the hospital</p></div><button className="text-link">View activity log <ArrowUpRight size={15} /></button></div>
            <div className="activity-list">
              {(dashboardData?.activities || []).map((item) => {
                const config = {
                  "Patient Admission": { icon: UserRound, color: "blue", title: "Patient admission" },
                  "Bed Allocation": { icon: BedDouble, color: "green", title: "Bed allocation" },
                  "Emergency": { icon: Ambulance, color: "orange", title: "Emergency update" },
                  "Patient Discharge": { icon: UserRound, color: "purple", title: "Patient discharge" },
                  "Appointment": { icon: CalendarDays, color: "blue", title: "Appointment update" }
                }[item.activity_type] || {
                  icon: Activity,
                  color: "blue",
                  title: item.activity_type
                };

                const Icon = config.icon;

                return (
                  <div className="activity-item" key={item.id}>
                    <div className={`activity-icon ${config.color}`}><Icon size={17} /></div>
                    <div className="activity-description">
                      <strong>{config.title}</strong>
                      <span>{item.description}</span>
                    </div>
                    <time>
                      {new Date(item.created_at).toLocaleString([], {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </time>
                  </div>
                );
              })}
              {(!dashboardData?.activities || dashboardData.activities.length === 0) && (
                <div className="empty-state">No recent hospital activity.</div>
              )}
            </div>
          </section>

            </>
          )}

          <footer className="page-footer">
            <span>© 2026 IAB Multispeciality Hospital · MediOps 360</span>
            <span className="developer-credit">
              Project Developed and Deployed by <strong>Irfan Ahmad</strong> · DevOps Engineer
              <a href="https://github.com/Irfan-devops1" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="https://github.com/Irfan-devops1/MediOps-360" target="_blank" rel="noopener noreferrer">Project Repository</a>
            </span>
            <span><i className="status-dot" /> Demo environment · Synthetic data</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
