import React, { useEffect, useState } from "react";
import { UserCheck, Bell, Calendar, MessageSquare, CheckCircle2, Plus, Save } from "lucide-react";
import api from "../services/api";

const INTEREST_OPTIONS = [
  "AI/ML",
  "AgriTech",
  "FinTech",
  "HealthTech",
  "CleanTech",
  "B2B GTM",
  "Seed Fundraising",
  "IP & Regulatory",
  "Supply Chain",
  "Product Architecture",
];

function MentorPortal({ mentorId: initialMentorId, initialTab = "profile" }) {
  const [mentors, setMentors] = useState([]);
  const [selectedMentorId, setSelectedMentorId] = useState(initialMentorId || 1);
  const [dashboard, setDashboard] = useState(null);
  const [subTab, setSubTab] = useState("profile"); // profile | portfolio | startup_eoi | connections | feedback | notifications
  const [feedbackTab, setFeedbackTab] = useState("About Startup"); // About Startup | For Incubators
  const [portfolioDrafts, setPortfolioDrafts] = useState({});

  const [profileForm, setProfileForm] = useState({
    name: "",
    title: "",
    organization: "",
    expertise: "",
    areas_of_interest: "",
    experience_years: 10,
    bio: "",
    linkedin_url: "",
    availability: "",
  });
  const [profileSaved, setProfileSaved] = useState(false);

  const [apptForm, setApptForm] = useState({
    startup_id: "",
    title: "",
    appointment_date: "2026-12-24",
    appointment_time: "03:30 PM",
    meeting_link: "https://meet.jit.si/SmartStartupDPI-MentorSession",
    agenda: "",
  });
  const [checkDate, setCheckDate] = useState("2026-12-19");

  const [feedbackForm, setFeedbackForm] = useState({
    startup_id: "",
    category: "GTM & Product",
    message: "",
  });

  const loadMentors = async () => {
    const res = await api.get("/api/mentors");
    setMentors(res.data || []);
    if (!initialMentorId && res.data?.length) {
      setSelectedMentorId(res.data[0].id);
    }
  };

  const loadDashboard = async (id) => {
    if (!id) return;
    const res = await api.get(`/api/portals/mentor/${id}/dashboard`);
    const data = res.data;
    setDashboard(data);
    setPortfolioDrafts(Object.fromEntries((data.mentoring_list || []).map((item) => [item.allocation_id, { notes: item.notes || "", status: item.status || "Active" }])));
    setProfileForm({
      name: data.mentor.name || "",
      title: data.mentor.title || "",
      organization: data.mentor.organization || "",
      expertise: data.mentor.expertise || "",
      areas_of_interest: data.mentor.areas_of_interest || "",
      experience_years: data.mentor.experience_years || 10,
      bio: data.mentor.bio || "",
      linkedin_url: data.mentor.linkedin_url || "",
      availability: data.mentor.availability || "",
    });
    if (data.all_startups?.length && !apptForm.startup_id) {
      setApptForm((f) => ({ ...f, startup_id: data.all_startups[0].id }));
      setFeedbackForm((f) => ({ ...f, startup_id: data.all_startups[0].id }));
    }
  };

  useEffect(() => {
    loadMentors();
  }, []);

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    loadDashboard(selectedMentorId);
  }, [selectedMentorId]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await api.patch(`/api/portals/mentor/${selectedMentorId}/profile`, {
      ...profileForm,
      experience_years: Number(profileForm.experience_years),
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
    loadDashboard(selectedMentorId);
  };

  const toggleInterest = (tag) => {
    const current = profileForm.areas_of_interest
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.includes(tag);
    const next = exists ? current.filter((x) => x !== tag) : [...current, tag];
    setProfileForm({ ...profileForm, areas_of_interest: next.join(", ") });
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    await api.post("/api/portals/appointments", {
      startup_id: Number(apptForm.startup_id),
      mentor_id: Number(selectedMentorId),
      title: apptForm.title,
      appointment_date: apptForm.appointment_date,
      appointment_time: apptForm.appointment_time,
      meeting_link: apptForm.meeting_link,
      agenda: apptForm.agenda,
      status: "Scheduled",
      created_by_role: "mentor",
    });
    setApptForm((f) => ({ ...f, title: "", agenda: "" }));
    loadDashboard(selectedMentorId);
  };

  const updateApptStatus = async (id, status) => {
    await api.patch(`/api/portals/appointments/${id}`, { status });
    loadDashboard(selectedMentorId);
  };

  const handleEoiDecision = async (eoiId, eoi_status) => {
    await api.patch(`/api/portals/startup/eoi/${eoiId}`, { eoi_status });
    loadDashboard(selectedMentorId);
  };

  const handlePortfolioSave = async (allocationId) => {
    await api.patch(`/api/portals/mentor/${selectedMentorId}/portfolio/${allocationId}`, portfolioDrafts[allocationId]);
    loadDashboard(selectedMentorId);
  };

  const markNotifRead = async (id) => {
    await api.patch(`/api/portals/notifications/${id}/read`);
    loadDashboard(selectedMentorId);
  };

  const handlePostFeedback = async (e) => {
    e.preventDefault();
    await api.post("/api/portals/mentor/feedback", {
      mentor_id: Number(selectedMentorId),
      startup_id: feedbackTab === "About Startup" ? Number(feedbackForm.startup_id) : null,
      target_type: feedbackTab,
      category: feedbackForm.category,
      message: feedbackForm.message,
    });
    setFeedbackForm((f) => ({ ...f, message: "" }));
    loadDashboard(selectedMentorId);
  };

  if (!dashboard) {
    return <div className="card">Loading Mentor Dashboard Board...</div>;
  }

  const { mentor, mentoring_list, eoi_requests, schedule, notifications, feedback_suggestions, all_startups } = dashboard;
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const selectedInterests = profileForm.areas_of_interest.split(",").map((s) => s.trim()).filter(Boolean);
  const matchingScheduleForCheck = schedule.filter((s) => s.appointment_date === checkDate);

  return (
    <div>
      {/* Mentor Dashboard Board Header */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <span className="badge badge-green"><UserCheck size={13} /> Mentor Login → Dashboard Board</span>
            <h2 style={{ margin: "6px 0 4px" }}>{mentor.name}</h2>
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              {mentor.title} · {mentor.organization} · {mentor.experience_years} yrs exp · Rating {mentor.rating}/5
            </div>
          </div>
          {!initialMentorId && (
            <div className="field">
              <label>Switch Mentor Account</label>
              <select value={selectedMentorId} onChange={(e) => setSelectedMentorId(Number(e.target.value))}>
                {mentors.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.organization})</option>)}
              </select>
            </div>
          )}
        </div>

        <div className="grid-4" style={{ marginTop: 14 }}>
          <div className="kpi-card">
            <div className="kpi-label">Startups Mentoring</div>
            <div className="kpi-value">{mentoring_list.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Startup EOI Requests</div>
            <div className="kpi-value">{eoi_requests.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Scheduled Appointments</div>
            <div className="kpi-value">{schedule.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Unread Notifications</div>
            <div className="kpi-value">{unreadCount}</div>
          </div>
        </div>
      </div>

      {/* Dashboard Board Tabs */}
      <div className="tabs">
        <button className={`tab-btn ${subTab === "profile" ? "active" : ""}`} type="button" onClick={() => setSubTab("profile")}>
          Profile
        </button>
        <button className={`tab-btn ${subTab === "portfolio" ? "active" : ""}`} type="button" onClick={() => setSubTab("portfolio")}>
          Portfolio ({mentoring_list.length})
        </button>
        <button className={`tab-btn ${subTab === "startup_eoi" ? "active" : ""}`} type="button" onClick={() => setSubTab("startup_eoi")}>
          Startup EOI ({eoi_requests.length})
        </button>
        <button className={`tab-btn ${subTab === "connections" ? "active" : ""}`} type="button" onClick={() => setSubTab("connections")}>
          Startup / Incubator Connect
        </button>
        <button className={`tab-btn ${subTab === "feedback" ? "active" : ""}`} type="button" onClick={() => setSubTab("feedback")}>
          Feedback &amp; Reports
        </button>
        <button className={`tab-btn ${subTab === "notifications" ? "active" : ""}`} type="button" onClick={() => setSubTab("notifications")}>
          Notifications ({unreadCount} New)
        </button>
      </div>

      {/* 1. CREATE PROFILE (DETAILED) & AREA OF INTEREST */}
      {subTab === "profile" && (
        <div className="card">
          <div className="card-header">
            <h3>Create / Update Detailed Mentor Profile &amp; Area of Interest</h3>
            {profileSaved && <span className="badge badge-green"><CheckCircle2 size={13} /> Profile Saved</span>}
          </div>
          <form onSubmit={handleSaveProfile} className="form-grid">
            <div className="field">
              <label>Full Name</label>
              <input required value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
            </div>
            <div className="field">
              <label>Designation / Title</label>
              <input value={profileForm.title} onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })} />
            </div>
            <div className="field">
              <label>Organization</label>
              <input value={profileForm.organization} onChange={(e) => setProfileForm({ ...profileForm, organization: e.target.value })} />
            </div>
            <div className="field">
              <label>Years of Experience</label>
              <input type="number" min="1" value={profileForm.experience_years} onChange={(e) => setProfileForm({ ...profileForm, experience_years: e.target.value })} />
            </div>
            <div className="field">
              <label>Core Expertise</label>
              <input value={profileForm.expertise} onChange={(e) => setProfileForm({ ...profileForm, expertise: e.target.value })} />
            </div>
            <div className="field">
              <label>Weekly Availability Window</label>
              <input value={profileForm.availability} onChange={(e) => setProfileForm({ ...profileForm, availability: e.target.value })} />
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label>Area of Interest (Select Tags or Edit Below)</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
                {INTEREST_OPTIONS.map((tag) => {
                  const active = selectedInterests.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleInterest(tag)}
                      className={`btn btn-sm ${active ? "btn-primary" : "btn-outline"}`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              <input value={profileForm.areas_of_interest} onChange={(e) => setProfileForm({ ...profileForm, areas_of_interest: e.target.value })} />
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label>Detailed Bio</label>
              <textarea value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label>LinkedIn / Profile URL</label>
              <input value={profileForm.linkedin_url} onChange={(e) => setProfileForm({ ...profileForm, linkedin_url: e.target.value })} />
            </div>
            <div>
              <button className="btn btn-primary" type="submit"><Save size={15} /> Save Mentor Profile</button>
            </div>
          </form>
        </div>
      )}

      {/* 2. MENTOR PORTFOLIO */}
      {subTab === "portfolio" && (
        <div style={{ display: "grid", gap: 18 }}>
          <div className="card">
            <div className="card-header"><h3>Mentor Portfolio — assigned startups</h3></div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Startup</th><th>Slot</th><th>Program &amp; Cohort</th><th>Sector &amp; Stage</th><th>AI Match</th><th>Mentorship notes</th><th>Status / Save</th></tr>
                </thead>
                <tbody>
                  {mentoring_list.map((item) => (
                    <tr key={item.allocation_id}>
                      <td><strong>{item.startup?.name}</strong><div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{item.startup?.founder_name}</div></td>
                      <td><span className="badge badge-blue">{item.mentor_slot}</span></td>
                      <td>{item.program_name}<div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{item.cohort_name}</div></td>
                      <td>{item.startup?.sector} · {item.startup?.stage}</td>
                      <td><span className="badge badge-green">{item.ai_match_score}%</span></td>
                      <td><textarea aria-label={`Mentorship notes for ${item.startup?.name}`} value={portfolioDrafts[item.allocation_id]?.notes || ""} onChange={(e) => setPortfolioDrafts((d) => ({ ...d, [item.allocation_id]: { ...d[item.allocation_id], notes: e.target.value } }))} /></td>
                      <td><select value={portfolioDrafts[item.allocation_id]?.status || "Active"} onChange={(e) => setPortfolioDrafts((d) => ({ ...d, [item.allocation_id]: { ...d[item.allocation_id], status: e.target.value } }))}><option>Active</option><option>Paused</option><option>Completed</option></select><button className="btn btn-primary btn-sm" type="button" style={{ marginTop: 5 }} onClick={() => handlePortfolioSave(item.allocation_id)}>Save</button></td>
                    </tr>
                  ))}
                  {mentoring_list.length === 0 && <tr><td colSpan="7">No startups have been assigned to this mentor yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === "startup_eoi" && (
        <div className="card">
            <div className="card-header"><h3>EOI requests from startups — review and decide</h3></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Startup</th><th>Topic &amp; Message</th><th>Status</th><th>Decision</th></tr></thead>
                <tbody>
                  {eoi_requests.map((eoi) => (
                    <tr key={eoi.id}>
                      <td><strong>{eoi.startup_name}</strong><div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{eoi.startup_sector}</div></td>
                      <td><strong>{eoi.preferred_topic}</strong><div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{eoi.eoi_message}</div></td>
                      <td><span className="badge badge-blue">{eoi.eoi_status}</span></td>
                      <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {!["Accepted", "Declined"].includes(eoi.eoi_status) ? <>
                          <button className="btn btn-accent btn-sm" type="button" onClick={() => handleEoiDecision(eoi.id, "Accepted")}>Accept</button>
                          <button className="btn btn-outline btn-sm" type="button" onClick={() => handleEoiDecision(eoi.id, "Shortlisted")}>Shortlist</button>
                          <button className="btn btn-danger btn-sm" type="button" onClick={() => handleEoiDecision(eoi.id, "Declined")}>Decline</button>
                        </> : <span className="badge badge-slate">Decision saved</span>}
                      </td>
                    </tr>
                  ))}
                  {eoi_requests.length === 0 && <tr><td colSpan="4">No startup EOI requests yet.</td></tr>}
                </tbody>
              </table>
            </div>
        </div>
      )}

      {/* 3. SCHEDULE APPOINTMENT / VIEW & CHECK SCHEDULE */}
      {subTab === "connections" && (
        <div>
          <div className="grid-2">
            <div className="card">
              <div className="card-header"><h3><Calendar size={17} style={{ verticalAlign: "middle", marginRight: 6 }} />Connect with a startup or incubator — schedule a startup meeting</h3></div>
              <form onSubmit={handleCreateAppointment} style={{ display: "grid", gap: 10 }}>
                <div className="field">
                  <label>Select Startup</label>
                  <select value={apptForm.startup_id} onChange={(e) => setApptForm({ ...apptForm, startup_id: e.target.value })}>
                    {all_startups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Appointment Title</label>
                  <input required value={apptForm.title} onChange={(e) => setApptForm({ ...apptForm, title: e.target.value })} placeholder="e.g., Monthly Traction & IP Review" />
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label>Date</label>
                    <input type="date" required value={apptForm.appointment_date} onChange={(e) => setApptForm({ ...apptForm, appointment_date: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Time</label>
                    <input required value={apptForm.appointment_time} onChange={(e) => setApptForm({ ...apptForm, appointment_time: e.target.value })} />
                  </div>
                </div>
                <div className="field">
                  <label>Meeting Link</label>
                  <input value={apptForm.meeting_link} onChange={(e) => setApptForm({ ...apptForm, meeting_link: e.target.value })} />
                </div>
                <div className="field">
                  <label>Agenda</label>
                  <textarea value={apptForm.agenda} onChange={(e) => setApptForm({ ...apptForm, agenda: e.target.value })} />
                </div>
                <button className="btn btn-primary" type="submit"><Plus size={15} /> Create Appointment</button>
              </form>
            </div>

            <div className="card">
              <div className="card-header"><h3>Check Schedule by Date</h3></div>
              <div className="field" style={{ marginBottom: 14 }}>
                <label>Select Date to Check Availability</label>
                <input type="date" value={checkDate} onChange={(e) => setCheckDate(e.target.value)} />
              </div>
              <p style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                Default Availability: <strong>{mentor.availability}</strong>
              </p>
              {matchingScheduleForCheck.length === 0 ? (
                <div style={{ padding: 14, borderRadius: 10, background: "var(--accent-soft)", color: "var(--accent)", fontSize: "0.85rem", fontWeight: 600 }}>
                  All slots are free on {checkDate}.
                </div>
              ) : (
                <div style={{ display: "grid", gap: 8 }}>
                  {matchingScheduleForCheck.map((s) => (
                    <div key={s.id} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--border)", background: "var(--surface-muted)" }}>
                      <strong>{s.appointment_time}</strong> — {s.startup_name} ({s.title})
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header"><h3>Schedule — View All Appointments</h3></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Startup</th><th>Title &amp; Agenda</th><th>Date &amp; Time</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {schedule.map((ap) => (
                    <tr key={ap.id}>
                      <td><strong>{ap.startup_name}</strong></td>
                      <td><strong>{ap.title}</strong><div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{ap.agenda}</div></td>
                      <td>{ap.appointment_date} · {ap.appointment_time}</td>
                      <td><span className={`badge ${ap.status === "Completed" ? "badge-green" : "badge-blue"}`}>{ap.status}</span></td>
                      <td>
                        {ap.status !== "Completed" && (
                          <button className="btn btn-accent btn-sm" type="button" onClick={() => updateApptStatus(ap.id, "Completed")}>
                            Mark Completed
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. NOTIFICATIONS */}
      {subTab === "notifications" && (
        <div className="card">
          <div className="card-header"><h3><Bell size={17} style={{ verticalAlign: "middle", marginRight: 6 }} />Notifications</h3></div>
          <div style={{ display: "grid", gap: 10 }}>
            {notifications.map((n) => (
              <div
                key={n.id}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: "1px solid var(--border)",
                  background: n.is_read ? "#fff" : "var(--primary-soft)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div>
                  <strong>{n.title}</strong>
                  <div style={{ fontSize: "0.83rem", color: "var(--text-muted)" }}>{n.message}</div>
                </div>
                {!n.is_read ? (
                  <button className="btn btn-primary btn-sm" type="button" onClick={() => markNotifRead(n.id)}>Mark Read</button>
                ) : (
                  <span className="badge badge-slate">Read</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feedback, connection suggestions, and report */}
      {subTab === "feedback" && (
        <div>
          <p style={{ color: "var(--text-muted)" }}>Use the Startup and Incubator options below to send a connect request or guidance note. Session ratings and progress are summarized in this report.</p>
          <div className="grid-4" style={{ marginBottom: 16 }}>
            <div className="kpi-card"><div className="kpi-label">Active startups in portfolio</div><div className="kpi-value">{dashboard.performance_report?.assigned_startups ?? mentoring_list.length}</div></div>
            <div className="kpi-card"><div className="kpi-label">Sessions completed</div><div className="kpi-value">{dashboard.performance_report?.completed_sessions ?? 0}</div></div>
            <div className="kpi-card"><div className="kpi-label">Total sessions</div><div className="kpi-value">{dashboard.performance_report?.total_sessions ?? 0}</div></div>
            <div className="kpi-card"><div className="kpi-label">Average startup rating</div><div className="kpi-value">{dashboard.performance_report?.average_startup_rating ?? "—"}{dashboard.performance_report?.average_startup_rating ? "/5" : ""}</div></div>
          </div>
          {(dashboard.performance_report?.success_stories || []).length > 0 && <div className="card"><h3>Positive outcomes / success stories</h3>{dashboard.performance_report.success_stories.map((story, index) => <p key={`${story.startup_name}-${index}`}><strong>{story.startup_name}</strong> · {story.topic} · {story.rating}/5<br />{story.story}</p>)}</div>}
          <div className="card">
            <div className="card-header"><h3>Mentorship session report</h3></div>
            {(dashboard.performance_report?.sessions || []).length === 0 ? <p>No mentorship sessions have been reported yet.</p> : <div className="table-wrap"><table><thead><tr><th>Date</th><th>Startup</th><th>Topic</th><th>Status</th><th>Startup rating</th><th>Mentor rating</th><th>Notes</th></tr></thead><tbody>{dashboard.performance_report.sessions.map((session) => <tr key={session.id}><td>{session.date}</td><td>{session.startup_name}</td><td>{session.topic}</td><td>{session.status}</td><td>{session.startup_rating}/5</td><td>{session.mentor_rating}/5</td><td>{session.feedback || "—"}</td></tr>)}</tbody></table></div>}
          </div>
          <div className="tabs">
            <button className={`tab-btn ${feedbackTab === "About Startup" ? "active" : ""}`} type="button" onClick={() => setFeedbackTab("About Startup")}>
              About Startup
            </button>
            <button className={`tab-btn ${feedbackTab === "For Incubators" ? "active" : ""}`} type="button" onClick={() => setFeedbackTab("For Incubators")}>
              For Incubators
            </button>
          </div>

          <div className="card">
            <div className="card-header">
              <h3><MessageSquare size={17} style={{ verticalAlign: "middle", marginRight: 6 }} />Send connect request / feedback ({feedbackTab})</h3>
            </div>
            <form onSubmit={handlePostFeedback} className="form-grid">
              {feedbackTab === "About Startup" && (
                <div className="field">
                  <label>Select Startup</label>
                  <select value={feedbackForm.startup_id} onChange={(e) => setFeedbackForm({ ...feedbackForm, startup_id: e.target.value })}>
                    {all_startups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              )}
              <div className="field">
                <label>Category</label>
                <select value={feedbackForm.category} onChange={(e) => setFeedbackForm({ ...feedbackForm, category: e.target.value })}>
                  <option value="GTM & Product">GTM &amp; Product</option>
                  <option value="Fundraising Readiness">Fundraising Readiness</option>
                  <option value="Cohort Operations">Cohort Operations</option>
                  <option value="Technical & IP">Technical &amp; IP</option>
                </select>
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Suggestion / Feedback Message</label>
                <textarea required value={feedbackForm.message} onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })} placeholder="Share structured recommendations..." />
              </div>
              <div>
                <button className="btn btn-primary" type="submit"><Plus size={15} /> Submit {feedbackTab}</button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-header"><h3>Submitted Feedback &amp; Suggestions</h3></div>
            <div style={{ display: "grid", gap: 10 }}>
              {feedback_suggestions
                .filter((fb) => fb.target_type === feedbackTab)
                .map((fb) => (
                  <div key={fb.id} style={{ padding: 12, borderRadius: 10, border: "1px solid var(--border)", background: "var(--surface-muted)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <strong>{fb.startup_name ? `Startup: ${fb.startup_name}` : "Addressed to State Incubator Mission"}</strong>
                      <span className="badge badge-blue">{fb.category}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: "0.85rem" }}>{fb.message}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MentorPortal;
