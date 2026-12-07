import { useEffect, useState } from "react";
import {
  Activity, BedDouble, Bell, CalendarDays, CheckCircle2,
  ChevronDown, Clock3, ClipboardList, HeartPulse, LayoutDashboard,
  LogOut, Menu, Search, Settings, ShieldAlert, Stethoscope,
  Users, UserRound, X, TrendingUp, ArrowUpRight, MoreHorizontal,
  Building2, Ambulance, CircleDot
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
];

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(false);
  const [patientsError, setPatientsError] = useState("");
  const [appointmentRecords, setAppointmentRecords] = useState([]);
  const [beds, setBeds] = useState([]);

  useEffect(() => {
    if (activePage !== "Patients") return;

    const fetchPatients = async () => {
      try {
        setPatientsLoading(true);
        setPatientsError("");

        const response = await fetch("/api/patients");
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
    const fetchPageData = async () => {
      try {
        if (activePage === "Appointments") {
          const response = await fetch("/api/appointments");
          if (!response.ok) throw new Error("Unable to load appointments");
          setAppointmentRecords(await response.json());
        }

        if (activePage === "Bed Management") {
          const response = await fetch("/api/beds");
          if (!response.ok) throw new Error("Unable to load beds");
          setBeds(await response.json());
        }
      } catch (error) {
        console.error("Page data error:", error);
      }
    };

    fetchPageData();
  }, [activePage]);

  const visibleAppointments = appointments.filter((item) =>
    `${item.name} ${item.id} ${item.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const visiblePatients = patients.filter((patient) =>
    `${patient.full_name} ${patient.patient_code} ${patient.address || ""} ${patient.department || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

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

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><HeartPulse size={24} /></div>
          <div>
            <div className="brand-name">MediOps <span>360</span></div>
            <div className="brand-caption">HOSPITAL OPERATIONS</div>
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
          <button className="nav-item" onClick={() => setActivePage("Reports")}><Activity size={18} /><span>Reports & Analytics</span></button>
          <button className="nav-item" onClick={() => setActivePage("Settings")}><Settings size={18} /><span>Settings</span></button>
        </nav>

        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon"><Stethoscope size={18} /></div>
            <strong>Hospital operations</strong>
            <p>One workspace for your hospital teams.</p>
            <span>MEDIOPS 360 · DEMO</span>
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
              <div className="eyebrow"><span className="eyebrow-line" /> HOSPITAL COMMAND CENTER</div>
              <h1>{activePage === "Overview" ? "Hospital Overview" : activePage}</h1>
              <p>Monitor hospital activity and coordinate daily operations.</p>
            </div>
            <div className="welcome-actions">
              <div className="date-chip"><CalendarDays size={16} /> Monday, December 7, 2026</div>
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
                <span className="appointment-count">{visiblePatients.length} results</span>
              </div>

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
          ) : (
            <>
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top"><span>Total Patients</span><div className="stat-icon blue-bg"><Users size={19} /></div></div>
              <div className="stat-value">1,284</div>
              <div className="stat-footer"><span className="trend positive"><TrendingUp size={14} /> 8.2%</span><span>vs. last month</span></div>
              <div className="stat-accent blue-accent" />
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Occupied Beds</span><div className="stat-icon purple-bg"><BedDouble size={19} /></div></div>
              <div className="stat-value">186 <small>/ 226</small></div>
              <div className="stat-footer"><span className="trend positive">82.3%</span><span>bed occupancy</span></div>
              <div className="mini-progress"><span style={{ width: "82.3%" }} /></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Today's Appointments</span><div className="stat-icon green-bg"><CalendarDays size={19} /></div></div>
              <div className="stat-value">48</div>
              <div className="stat-footer"><span className="trend positive"><TrendingUp size={14} /> 12.5%</span><span>vs. yesterday</span></div>
              <div className="stat-accent green-accent" />
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Active Emergencies</span><div className="stat-icon orange-bg"><ShieldAlert size={19} /></div></div>
              <div className="stat-value">07</div>
              <div className="stat-footer"><span className="trend warning"><CircleDot size={13} /> 3 critical</span><span>requiring attention</span></div>
              <div className="stat-accent orange-accent" />
            </div>
          </section>

          <section className="dashboard-grid">
            <div className="panel admissions-panel">
              <div className="panel-header">
                <div><h2>Patient Flow</h2><p>Admissions and discharges over the last 7 days</p></div>
                <button className="select-chip">This week <ChevronDown size={14} /></button>
              </div>
              <div className="chart-legend"><span><i className="legend-blue" /> Admissions</span><span><i className="legend-green" /> Discharges</span></div>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={admissionData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="admissionFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4779ed" stopOpacity={0.22} /><stop offset="95%" stopColor="#4779ed" stopOpacity={0} /></linearGradient>
                      <linearGradient id="dischargeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#18b88a" stopOpacity={0.15} /><stop offset="95%" stopColor="#18b88a" stopOpacity={0} /></linearGradient>
                    </defs>
                    <CartesianGrid stroke="#edf0f5" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#8a94a6", fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8a94a6", fontSize: 12 }} />
                    <Tooltip contentStyle={{ border: "1px solid #e8ecf2", borderRadius: 10, fontSize: 12 }} />
                    <Area type="monotone" dataKey="patients" name="Admissions" stroke="#4779ed" strokeWidth={2.5} fill="url(#admissionFill)" />
                    <Area type="monotone" dataKey="discharges" name="Discharges" stroke="#18b88a" strokeWidth={2.5} fill="url(#dischargeFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-summary">
                <div><span>Total admissions</span><strong>430</strong></div>
                <div><span>Total discharges</span><strong>272</strong></div>
                <div><span>Net patient flow</span><strong className="blue-text">+158</strong></div>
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
                  <div className="donut-label"><strong>82.3%</strong><span>Occupied</span></div>
                </div>
              </div>
              <div className="bed-legend">
                <div><span className="legend-square occupied" /> <span>Occupied beds</span><strong>186</strong></div>
                <div><span className="legend-square available" /> <span>Available beds</span><strong>40</strong></div>
                <div><span className="legend-square maintenance" /> <span>Maintenance</span><strong>12</strong></div>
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
                    {visibleAppointments.map((item) => (
                      <tr key={item.id}>
                        <td><div className="patient-cell"><div className={`patient-avatar ${item.color}`}>{item.initials}</div><div><strong>{item.name}</strong><span>{item.id}</span></div></div></td>
                        <td>{item.department}</td>
                        <td><span className="time-cell"><Clock3 size={13} /> {item.time}</span></td>
                        <td><span className={`status-pill ${item.status.toLowerCase().replace(" ", "-")}`}><i />{item.status}</span></td>
                      </tr>
                    ))}
                    {visibleAppointments.length === 0 && <tr><td colSpan="4" className="empty-state">No matching appointments found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="panel departments-panel">
              <div className="panel-header"><div><h2>Department Activity</h2><p>Patient load by department</p></div><button className="more-button"><MoreHorizontal size={20} /></button></div>
              <div className="department-list">
                {departments.map((dept) => (
                  <div className="department-item" key={dept.name}>
                    <div className="department-top"><strong>{dept.name}</strong><span>{dept.patients} patients</span></div>
                    <div className="department-track"><span className={dept.color} style={{ width: `${(dept.patients / dept.capacity) * 100}%` }} /></div>
                    <div className="department-bottom"><span>Capacity utilization</span><span>{Math.round((dept.patients / dept.capacity) * 100)}%</span></div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel activity-panel">
            <div className="panel-header"><div><h2>Recent Hospital Activity</h2><p>Latest operational updates across the hospital</p></div><button className="text-link">View activity log <ArrowUpRight size={15} /></button></div>
            <div className="activity-list">
              {activities.map((item, index) => {
                const Icon = item.icon;
                return <div className="activity-item" key={index}><div className={`activity-icon ${item.color}`}><Icon size={17} /></div><div className="activity-description"><strong>{item.title}</strong><span>{item.detail}</span></div><time>{item.time}</time></div>;
              })}
            </div>
          </section>

            </>
          )}

          <footer className="page-footer"><span>© 2026 MediOps 360 · Hospital Operations Platform</span><span><i className="status-dot" /> Demo environment · Synthetic data</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
