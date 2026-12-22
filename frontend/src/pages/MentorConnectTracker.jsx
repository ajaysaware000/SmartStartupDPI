import React, { useEffect, useState } from "react";
import { CalendarDays, Users, BarChart3, Plus, Sparkles, CheckCircle2, Trash2, Edit3 } from "lucide-react";
import api from "../services/api";

function MentorConnectTracker() {
  const [subTab, setSubTab] = useState("directory"); // directory | plan | allocation | regular
  const [regularView, setRegularView] = useState("meetups"); // meetups | stats | feedback
  const [allocView, setAllocView] = useState("allocated"); // allocated | unallocated

  const [cohorts, setCohorts] = useState([]);
  const [startups, setStartups] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [directoryEdits, setDirectoryEdits] = useState({});
  const [mentorRequests, setMentorRequests] = useState([]);
  const [directoryMessage, setDirectoryMessage] = useState("");
  const [savingMentorId, setSavingMentorId] = useState(null);
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState("");
  const [selectedCohort, setSelectedCohort] = useState("");

  const [activities, setActivities] = useState([]);
  const [startupStatuses, setStartupStatuses] = useState([]);
  const [allocatedList, setAllocatedList] = useState([]);
  const [unallocatedList, setUnallocatedList] = useState([]);
  const [aiMatches, setAiMatches] = useState([]);
  const [regularSessions, setRegularSessions] = useState([]);
  const [regularStats, setRegularStats] = useState(null);

  const [activityForm, setActivityForm] = useState({
    program_name: "State Seed Accelerator",
    cohort_name: "Cohort 2026-Q4",
    title: "",
    brief: "",
    date: "2026-12-24",
    schedule_time: "10:30 AM",
    meeting_link: "https://meet.jit.si/SmartStartupDPI-Session",
    meetup_organized: false,
  });

  const [statusForm, setStatusForm] = useState({
    program_name: "State Seed Accelerator",
    cohort_name: "Cohort 2026-Q4",
    startup_id: "",
    mentor_id: "",
    discussion_brief: "",
    status: "Scheduled",
  });

  const [allocForm, setAllocForm] = useState({
    program_name: "State Seed Accelerator",
    cohort_name: "Cohort 2026-Q4",
    startup_id: "",
    mentor_id: "",
    mentor_slot: "Mentor 1",
    mentorship_category: "General Mentorship",
    start_date: "2026-12-17",
    end_date: "",
    notes: "",
  });

  const [requestForm, setRequestForm] = useState({ startup_id: "", mentor_id: "", requested_topic: "", preferred_date: "" });

  const [sessionForm, setSessionForm] = useState({
    program_name: "State Seed Accelerator",
    cohort_name: "Cohort 2026-Q4",
    startup_id: "",
    mentor_id: "",
    session_date: "2026-12-16",
    topic: "",
    filled_by_startup: "",
    filled_by_mentor: "",
    filled_by_incubator: "",
    action_plan_summary: "",
    action_status: "In Progress",
    startup_rating: 5,
    mentor_rating: 5,
    feedback_notes: "",
    attendance: "Attended",
    follow_up_date: "",
    success_notes: "",
  });

  const [editingSession, setEditingSession] = useState(null);

  const loadReferenceData = async () => {
    const [cRes, sRes, mRes] = await Promise.all([
      api.get("/api/cohorts"),
      api.get("/api/startups"),
      api.get("/api/mentors"),
    ]);
    setCohorts(cRes.data || []);
    setStartups(sRes.data || []);
    setMentors(mRes.data || []);
    setDirectoryEdits(Object.fromEntries((mRes.data || []).map((m) => [m.id, {
      sector: m.sector || "",
      profile_links: m.profile_links || "",
      availability_days: m.availability_days || "",
      meeting_mode: m.meeting_mode || "Online",
      max_startups: m.max_startups ?? 3,
    }])));
    if (sRes.data?.length && !statusForm.startup_id) {
      setStatusForm((f) => ({ ...f, startup_id: sRes.data[0].id }));
      setAllocForm((f) => ({ ...f, startup_id: sRes.data[0].id }));
      setSessionForm((f) => ({ ...f, startup_id: sRes.data[0].id }));
      setRequestForm((f) => ({ ...f, startup_id: sRes.data[0].id }));
    }
    if (mRes.data?.length && !statusForm.mentor_id) {
      setStatusForm((f) => ({ ...f, mentor_id: mRes.data[0].id }));
      setAllocForm((f) => ({ ...f, mentor_id: mRes.data[0].id }));
      setSessionForm((f) => ({ ...f, mentor_id: mRes.data[0].id }));
      setRequestForm((f) => ({ ...f, mentor_id: mRes.data[0].id }));
    }
  };

  const loadTrackerData = async () => {
    const params = {};
    if (selectedProgram) params.program_name = selectedProgram;
    if (selectedCohort) params.cohort_name = selectedCohort;

    const [actRes, stRes, alRes, regRes, reqRes] = await Promise.all([
      api.get("/api/mentor-tracker/activities", { params }),
      api.get("/api/mentor-tracker/startup-statuses", { params }),
      api.get("/api/mentor-tracker/allocations", { params }),
      api.get("/api/mentor-tracker/regular-sessions"),
      api.get("/api/mentor-tracker/requests"),
    ]);

    setActivities(actRes.data || []);
    setStartupStatuses(stRes.data || []);
    setAllocatedList(alRes.data?.allocated || []);
    setUnallocatedList(alRes.data?.unallocated || []);
    setRegularSessions(regRes.data?.sessions || []);
    setRegularStats(regRes.data?.statistics || null);
    setMentorRequests(reqRes.data || []);
  };

  useEffect(() => {
    loadReferenceData();
  }, []);

  useEffect(() => {
    loadTrackerData();
  }, [selectedProgram, selectedCohort]);

  useEffect(() => {
    if (allocForm.startup_id) {
      api
        .get(`/api/ai/match-mentors/${allocForm.startup_id}`)
        .then((res) => setAiMatches(res.data?.matches || []))
        .catch(() => setAiMatches([]));
    }
  }, [allocForm.startup_id]);

  const programs = [...new Set(cohorts.map((c) => c.program_name))];
  const cohortNames = [...new Set(cohorts.map((c) => c.cohort_name))];

  const handleAddActivity = async (e) => {
    e.preventDefault();
    await api.post("/api/mentor-tracker/activities", {
      ...activityForm,
      status: activityForm.meetup_organized ? "Organized" : "Planned",
    });
    setActivityForm((f) => ({ ...f, title: "", brief: "" }));
    loadTrackerData();
  };

  const toggleMeetupOrganized = async (act) => {
    const nextVal = !act.meetup_organized;
    await api.patch(`/api/mentor-tracker/activities/${act.id}`, {
      meetup_organized: nextVal,
      status: nextVal ? "Organized" : "Planned",
    });
    loadTrackerData();
  };

  const handleAddStartupStatus = async (e) => {
    e.preventDefault();
    await api.post("/api/mentor-tracker/startup-statuses", {
      ...statusForm,
      startup_id: Number(statusForm.startup_id),
      mentor_id: Number(statusForm.mentor_id),
    });
    setStatusForm((f) => ({ ...f, discussion_brief: "" }));
    loadTrackerData();
  };

  const updateStartupStatus = async (id, status) => {
    await api.patch(`/api/mentor-tracker/startup-statuses/${id}`, { status });
    loadTrackerData();
  };

  const handleAllocateMentor = async (e) => {
    e.preventDefault();
    await api.post("/api/mentor-tracker/allocations", {
      ...allocForm,
      startup_id: Number(allocForm.startup_id),
      mentor_id: Number(allocForm.mentor_id),
    });
    setAllocForm((f) => ({ ...f, notes: "" }));
    loadTrackerData();
  };

  const handleDeleteAllocation = async (id) => {
    await api.delete(`/api/mentor-tracker/allocations/${id}`);
    loadTrackerData();
  };

  const handleAddRegularSession = async (e) => {
    e.preventDefault();
    await api.post("/api/mentor-tracker/regular-sessions", {
      ...sessionForm,
      startup_id: Number(sessionForm.startup_id),
      mentor_id: Number(sessionForm.mentor_id),
      startup_rating: Number(sessionForm.startup_rating),
      mentor_rating: Number(sessionForm.mentor_rating),
    });
    setSessionForm((f) => ({
      ...f,
      topic: "",
      filled_by_startup: "",
      filled_by_mentor: "",
      filled_by_incubator: "",
      action_plan_summary: "",
      feedback_notes: "",
      success_notes: "",
      attendance: "Attended",
      follow_up_date: "",
    }));
    loadTrackerData();
  };

  const handleSaveSessionEdit = async (e) => {
    e.preventDefault();
    if (!editingSession) return;
    await api.patch(`/api/mentor-tracker/regular-sessions/${editingSession.id}`, {
      filled_by_incubator: editingSession.filled_by_incubator,
      action_plan_summary: editingSession.action_plan_summary,
      action_status: editingSession.action_status,
      feedback_notes: editingSession.feedback_notes,
      startup_rating: Number(editingSession.startup_rating),
      mentor_rating: Number(editingSession.mentor_rating),
      attendance: editingSession.attendance,
      follow_up_date: editingSession.follow_up_date,
      success_notes: editingSession.success_notes,
    });
    setEditingSession(null);
    loadTrackerData();
  };

  const handleAddMentorRequest = async (e) => {
    e.preventDefault();
    setSubmittingRequest(true);
    setDirectoryMessage("");
    try {
      await api.post("/api/mentor-tracker/requests", {
        ...requestForm,
        startup_id: Number(requestForm.startup_id),
        mentor_id: Number(requestForm.mentor_id),
      });
      setRequestForm((form) => ({ ...form, requested_topic: "", preferred_date: "" }));
      await loadTrackerData();
      setDirectoryMessage("Mentorship request added.");
    } catch (error) {
      const detail = error.response?.data?.detail;
      setDirectoryMessage(`Could not add request: ${Array.isArray(detail) ? detail.map((item) => item.msg).join(", ") : detail || error.message}. Check that the backend is restarted and the Mentor Connect migration has run.`);
    } finally {
      setSubmittingRequest(false);
    }
  };

  const updateMentorRequest = async (requestId, status) => {
    await api.patch(`/api/mentor-tracker/requests/${requestId}`, { status });
    loadTrackerData();
  };

  const saveDirectoryDetails = async (mentorId) => {
    setSavingMentorId(mentorId);
    setDirectoryMessage("");
    try {
      const response = await api.patch(`/api/mentors/${mentorId}`, directoryEdits[mentorId]);
      setMentors((current) => current.map((mentor) => mentor.id === mentorId ? response.data : mentor));
      setDirectoryMessage("Mentor details saved.");
    } catch (error) {
      const detail = error.response?.data?.detail;
      setDirectoryMessage(`Could not save mentor details: ${Array.isArray(detail) ? detail.map((item) => item.msg).join(", ") : detail || error.message}. Check that the backend is restarted and the Mentor Connect migration has run.`);
    } finally {
      setSavingMentorId(null);
    }
  };

  return (
    <div>
      {/* Program & Cohort Global Filter */}
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h3 style={{ margin: 0 }}>Mentor Connect &amp; Tracker</h3>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Plan Mentor Connect · Allocation of Mentors · Regular Mentorship &amp; Statistics
            </span>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <select
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
              style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.84rem" }}
            >
              <option value="">All Programs</option>
              {programs.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              value={selectedCohort}
              onChange={(e) => setSelectedCohort(e.target.value)}
              style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.84rem" }}
            >
              <option value="">All Cohorts</option>
              {cohortNames.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid-4" style={{ marginTop: 14 }}>
        <div className="kpi-card"><div className="kpi-label">Active mentors</div><div className="kpi-value">{mentors.filter((mentor) => (mentor.status || "Active").toLowerCase() === "active").length}</div></div>
        <div className="kpi-card"><div className="kpi-label">Pending requests</div><div className="kpi-value">{mentorRequests.filter((request) => request.status === "Pending").length}</div></div>
        <div className="kpi-card"><div className="kpi-label">Completed sessions</div><div className="kpi-value">{regularSessions.filter((session) => session.action_status === "Completed").length}</div></div>
        <div className="kpi-card"><div className="kpi-label">Average startup rating</div><div className="kpi-value">{regularStats?.avg_startup_rating || 0}/5</div></div>
      </div>

      {/* Sub-module Tabs */}
      <div className="tabs">
        <button className={`tab-btn ${subTab === "plan" ? "active" : ""}`} type="button" onClick={() => setSubTab("plan")}>
          <CalendarDays size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
          Plan Mentor Connect
        </button>
        <button className={`tab-btn ${subTab === "allocation" ? "active" : ""}`} type="button" onClick={() => setSubTab("allocation")}>
          <Users size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
          Allocation of Mentors ({unallocatedList.length} Unallocated)
        </button>
        <button className={`tab-btn ${subTab === "regular" ? "active" : ""}`} type="button" onClick={() => setSubTab("regular")}>
          <BarChart3 size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
          Regular Mentorship &amp; Stats
        </button>
        <button className={`tab-btn ${subTab === "directory" ? "active" : ""}`} type="button" onClick={() => setSubTab("directory")}>
          <Users size={14} style={{ verticalAlign: "middle", marginRight: 6 }} /> Mentor Directory &amp; Requests
        </button>
      </div>

      {subTab === "directory" && <div>
        <div className="card">
          <div className="card-header"><h3>Mentor Directory &amp; Availability</h3></div>
          {directoryMessage && <div role="status" style={{ marginBottom: 12, color: directoryMessage.startsWith("Could not") ? "#b91c1c" : "#047857" }}>{directoryMessage}</div>}
          <div className="grid-2">
            {mentors.map((mentor) => {
              const edit = directoryEdits[mentor.id] || {};
              return <article className="kpi-card" key={mentor.id}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                  <div><h3 style={{ margin: "0 0 4px" }}>{mentor.name}</h3><div className="kpi-label">{mentor.title} · {mentor.organization}</div></div>
                  <span className={`badge ${(mentor.status || "Active") === "Active" ? "badge-green" : "badge-amber"}`}>{mentor.status || "Active"}</span>
                </div>
                <p><strong>Expertise:</strong> {mentor.expertise}</p>
                {mentor.sector && <p><strong>Sector:</strong> {mentor.sector}</p>}
                <p><strong>Experience:</strong> {mentor.experience_years} years · <strong>Email:</strong> {mentor.email}</p>
                {mentor.linkedin_url && <p><a href={mentor.linkedin_url} target="_blank" rel="noreferrer">LinkedIn profile</a></p>}
                {(mentor.profile_links || "").split(/\n|,\s*/).filter(Boolean).map((link, index) => <div key={index}><a href={link.trim()} target="_blank" rel="noreferrer">Additional profile link {index + 1}</a></div>)}
                <p><strong>Availability:</strong> {mentor.availability_days || "Days not set"} · {mentor.meeting_mode || "Online"} · Capacity {mentor.max_startups ?? 3}</p>
                <div className="form-grid">
                  <div className="field"><label>Sector</label><input value={edit.sector || ""} onChange={(e) => setDirectoryEdits({ ...directoryEdits, [mentor.id]: { ...edit, sector: e.target.value } })} placeholder="e.g. HealthTech" /></div>
                  <div className="field"><label>Available days</label><input value={edit.availability_days || ""} onChange={(e) => setDirectoryEdits({ ...directoryEdits, [mentor.id]: { ...edit, availability_days: e.target.value } })} placeholder="e.g. Tuesday, Thursday" /></div>
                  <div className="field"><label>Meeting mode</label><select value={edit.meeting_mode || "Online"} onChange={(e) => setDirectoryEdits({ ...directoryEdits, [mentor.id]: { ...edit, meeting_mode: e.target.value } })}><option>Online</option><option>Offline</option><option>Online / Offline</option></select></div>
                  <div className="field"><label>Startup capacity</label><input type="number" min="0" value={edit.max_startups ?? 3} onChange={(e) => setDirectoryEdits({ ...directoryEdits, [mentor.id]: { ...edit, max_startups: Number(e.target.value) } })} /></div>
                  <div className="field" style={{ gridColumn: "1 / -1" }}><label>Additional profile links (one per line)</label><textarea value={edit.profile_links || ""} onChange={(e) => setDirectoryEdits({ ...directoryEdits, [mentor.id]: { ...edit, profile_links: e.target.value } })} placeholder="Website, portfolio, LinkedIn..." /></div>
                  <button className="btn btn-primary btn-sm" type="button" disabled={savingMentorId === mentor.id} onClick={() => saveDirectoryDetails(mentor.id)}>{savingMentorId === mentor.id ? "Saving..." : "Save mentor details"}</button>
                </div>
              </article>;
            })}
          </div>
        </div>
        <div className="card">
          <div className="card-header"><h3>Mentorship Requests</h3></div>
          <form className="form-grid" onSubmit={handleAddMentorRequest}>
            <div className="field"><label>Startup</label><select required value={requestForm.startup_id} onChange={(e) => setRequestForm({ ...requestForm, startup_id: e.target.value })}>{startups.map((startup) => <option key={startup.id} value={startup.id}>{startup.name}</option>)}</select></div>
            <div className="field"><label>Mentor</label><select required value={requestForm.mentor_id} onChange={(e) => setRequestForm({ ...requestForm, mentor_id: e.target.value })}>{mentors.map((mentor) => <option key={mentor.id} value={mentor.id}>{mentor.name} — {mentor.expertise}</option>)}</select></div>
            <div className="field"><label>Requested topic</label><input required value={requestForm.requested_topic} onChange={(e) => setRequestForm({ ...requestForm, requested_topic: e.target.value })} placeholder="e.g. Product pricing" /></div>
            <div className="field"><label>Preferred date</label><input type="date" value={requestForm.preferred_date} onChange={(e) => setRequestForm({ ...requestForm, preferred_date: e.target.value })} /></div>
            <button className="btn btn-primary" type="submit" disabled={submittingRequest}><Plus size={14} /> {submittingRequest ? "Adding..." : "Add request"}</button>
          </form>
          <div className="table-wrap" style={{ marginTop: 16 }}><table><thead><tr><th>Startup</th><th>Mentor</th><th>Topic</th><th>Preferred date</th><th>Request date</th><th>Status / Decision</th></tr></thead><tbody>
            {mentorRequests.length === 0 ? <tr><td colSpan={6}>No mentorship requests yet.</td></tr> : mentorRequests.map((request) => <tr key={request.id}><td>{request.startup_name}</td><td>{request.mentor_name}</td><td>{request.requested_topic}</td><td>{request.preferred_date || "—"}</td><td>{request.request_date}</td><td><select value={request.status} onChange={(e) => updateMentorRequest(request.id, e.target.value)}><option>Pending</option><option>Accepted</option><option>Declined</option><option>Scheduled</option><option>Completed</option></select></td></tr>)}
          </tbody></table></div>
        </div>
      </div>}

      {/* TAB 1: PLAN MENTOR CONNECT */}
      {subTab === "plan" && (
        <div>
          <div className="card">
            <div className="card-header">
              <h3>Plan Mentor Connect Activity (Program &amp; Cohort)</h3>
            </div>
            <form onSubmit={handleAddActivity} className="form-grid">
              <div className="field">
                <label>Program</label>
                <select value={activityForm.program_name} onChange={(e) => setActivityForm({ ...activityForm, program_name: e.target.value })}>
                  {programs.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Cohort</label>
                <select value={activityForm.cohort_name} onChange={(e) => setActivityForm({ ...activityForm, cohort_name: e.target.value })}>
                  {cohortNames.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Activity Title</label>
                <input required value={activityForm.title} onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })} placeholder="e.g., GTM & Product Clinic" />
              </div>
              <div className="field">
                <label>Date</label>
                <input type="date" required value={activityForm.date} onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })} />
              </div>
              <div className="field">
                <label>Schedule / Time</label>
                <input required value={activityForm.schedule_time} onChange={(e) => setActivityForm({ ...activityForm, schedule_time: e.target.value })} />
              </div>
              <div className="field">
                <label>Meeting Link</label>
                <input value={activityForm.meeting_link} onChange={(e) => setActivityForm({ ...activityForm, meeting_link: e.target.value })} />
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Details — Brief</label>
                <textarea value={activityForm.brief} onChange={(e) => setActivityForm({ ...activityForm, brief: e.target.value })} placeholder="Brief agenda, expected outcomes, and mentor focus areas..." />
              </div>
              <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", fontWeight: 600 }}>
                  <input type="checkbox" checked={activityForm.meetup_organized} onChange={(e) => setActivityForm({ ...activityForm, meetup_organized: e.target.checked })} />
                  Meet Up Organized
                </label>
                <button className="btn btn-primary" type="submit"><Plus size={15} /> Add Mentor Connect Activity</button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Mentor Connect Activities</h3>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Program &amp; Cohort</th>
                    <th>Activity &amp; Brief</th>
                    <th>Date &amp; Schedule</th>
                    <th>Meeting Link</th>
                    <th>Meet Up Organized</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map((act) => (
                    <tr key={act.id}>
                      <td><strong>{act.program_name}</strong><div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{act.cohort_name}</div></td>
                      <td><strong>{act.title}</strong><div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{act.brief}</div></td>
                      <td>{act.date}<div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{act.schedule_time}</div></td>
                      <td>{act.meeting_link ? <a href={act.meeting_link} target="_blank" rel="noreferrer">Join Link</a> : "—"}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => toggleMeetupOrganized(act)}
                          className={`btn btn-sm ${act.meetup_organized ? "btn-accent" : "btn-outline"}`}
                        >
                          <CheckCircle2 size={14} />
                          {act.meetup_organized ? "Organized" : "Mark Organized"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Update or Status — Startup Wise</h3>
            </div>
            <form onSubmit={handleAddStartupStatus} className="form-grid" style={{ marginBottom: 16 }}>
              <div className="field">
                <label>Program</label>
                <select value={statusForm.program_name} onChange={(e) => setStatusForm({ ...statusForm, program_name: e.target.value })}>
                  {programs.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Cohort</label>
                <select value={statusForm.cohort_name} onChange={(e) => setStatusForm({ ...statusForm, cohort_name: e.target.value })}>
                  {cohortNames.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Startup</label>
                <select value={statusForm.startup_id} onChange={(e) => setStatusForm({ ...statusForm, startup_id: e.target.value })}>
                  {startups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Mentor</label>
                <select value={statusForm.mentor_id} onChange={(e) => setStatusForm({ ...statusForm, mentor_id: e.target.value })}>
                  {mentors.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Status</label>
                <select value={statusForm.status} onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Organized">Organized</option>
                  <option value="Completed">Completed</option>
                  <option value="Rescheduled">Rescheduled</option>
                </select>
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Discussion — Brief</label>
                <input required value={statusForm.discussion_brief} onChange={(e) => setStatusForm({ ...statusForm, discussion_brief: e.target.value })} placeholder="Key points discussed or focus for this startup-mentor pairing..." />
              </div>
              <div>
                <button className="btn btn-primary btn-sm" type="submit"><Plus size={14} /> Log Startup-Wise Status</button>
              </div>
            </form>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Startup</th>
                    <th>Mentor</th>
                    <th>Program &amp; Cohort</th>
                    <th>Discussion — Brief</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {startupStatuses.map((st) => (
                    <tr key={st.id}>
                      <td><strong>{st.startup_name}</strong></td>
                      <td>{st.mentor_name}</td>
                      <td>{st.program_name} · {st.cohort_name}</td>
                      <td>{st.discussion_brief}</td>
                      <td>
                        <select
                          value={st.status}
                          onChange={(e) => updateStartupStatus(st.id, e.target.value)}
                          style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: "0.8rem" }}
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Organized">Organized</option>
                          <option value="Completed">Completed</option>
                          <option value="Rescheduled">Rescheduled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALLOCATION OF MENTORS */}
      {subTab === "allocation" && (
        <div>
          <div className="card">
            <div className="card-header">
              <h3>Startup &amp; Mentor Allocation — Fill &amp; AI Match Preview</h3>
            </div>
            <div className="grid-2">
              <form onSubmit={handleAllocateMentor} className="form-grid">
                <div className="field">
                  <label>Program</label>
                  <select value={allocForm.program_name} onChange={(e) => setAllocForm({ ...allocForm, program_name: e.target.value })}>
                    {programs.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Cohort</label>
                  <select value={allocForm.cohort_name} onChange={(e) => setAllocForm({ ...allocForm, cohort_name: e.target.value })}>
                    {cohortNames.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Startup</label>
                  <select value={allocForm.startup_id} onChange={(e) => setAllocForm({ ...allocForm, startup_id: e.target.value })}>
                    {startups.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.sector})</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Mentor</label>
                  <select value={allocForm.mentor_id} onChange={(e) => setAllocForm({ ...allocForm, mentor_id: e.target.value })}>
                    {mentors.map((m) => <option key={m.id} value={m.id}>{m.name} — {m.expertise} · {m.availability_days || "Days not set"} · {m.meeting_mode || "Online"} · capacity {m.max_startups ?? 3}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Mentor Slot</label>
                  <select value={allocForm.mentor_slot} onChange={(e) => setAllocForm({ ...allocForm, mentor_slot: e.target.value })}>
                    <option value="Mentor 1">Mentor 1 (Primary)</option>
                    <option value="Mentor 2">Mentor 2 (Secondary)</option>
                    <option value="Domain Expert">Domain Expert</option>
                  </select>
                </div>
                <div className="field">
                  <label>Mentorship Category</label>
                  <select value={allocForm.mentorship_category} onChange={(e) => setAllocForm({ ...allocForm, mentorship_category: e.target.value })}>
                    <option>General Mentorship</option><option>Product</option><option>Technology</option><option>Business Strategy</option><option>Fundraising</option><option>Marketing &amp; Growth</option><option>Legal &amp; Compliance</option>
                  </select>
                </div>
                <div className="field"><label>Allocation start date</label><input type="date" value={allocForm.start_date} onChange={(e) => setAllocForm({ ...allocForm, start_date: e.target.value })} /></div>
                <div className="field"><label>Allocation end date</label><input type="date" value={allocForm.end_date} onChange={(e) => setAllocForm({ ...allocForm, end_date: e.target.value })} /></div>
                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <label>Allocation Notes</label>
                  <input value={allocForm.notes} onChange={(e) => setAllocForm({ ...allocForm, notes: e.target.value })} placeholder="Mentorship goals or milestone focus..." />
                </div>
                <div>
                  <button className="btn btn-primary" type="submit"><Plus size={15} /> Allocate Mentor</button>
                </div>
              </form>

              <div style={{ background: "var(--surface-muted)", borderRadius: 10, padding: 14, border: "1px solid var(--border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: "0.88rem", marginBottom: 10 }}>
                  <Sparkles size={16} color="#1d4ed8" /> AI-Recommended Mentors for Selected Startup
                </div>
                <div style={{ display: "grid", gap: 8 }}>
                  {aiMatches.slice(0, 3).map((m) => (
                    <div key={m.mentor_id} style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: 8, padding: 10, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                      <div>
                        <strong>{m.mentor_name}</strong> <span className="badge badge-blue">{m.score}% AI Match</span>
                        <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: 3 }}>{m.reason}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setAllocForm((f) => ({ ...f, mentor_id: m.mentor_id }))}
                      >
                        Select
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="tabs">
            <button className={`tab-btn ${allocView === "allocated" ? "active" : ""}`} type="button" onClick={() => setAllocView("allocated")}>
              Startup - Mentor List View ({allocatedList.length})
            </button>
            <button className={`tab-btn ${allocView === "unallocated" ? "active" : ""}`} type="button" onClick={() => setAllocView("unallocated")}>
              Startups - Mentor Not Allocated View ({unallocatedList.length})
            </button>
          </div>

          {allocView === "allocated" ? (
            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Startup</th>
                      <th>Allocated Mentor</th>
                      <th>Slot</th>
                      <th>Category &amp; Dates</th>
                      <th>Program &amp; Cohort</th>
                      <th>AI Match</th>
                      <th>Notes</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allocatedList.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.startup_name}</strong><div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{a.startup_sector}</div></td>
                        <td><strong>{a.mentor_name}</strong><div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{a.mentor_expertise}</div></td>
                        <td><span className="badge badge-blue">{a.mentor_slot}</span></td>
                        <td>{a.mentorship_category || "General Mentorship"}<div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{a.start_date || a.allocated_date} → {a.end_date || "Open"}</div></td>
                        <td>{a.program_name}<div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{a.cohort_name}</div></td>
                        <td><span className="badge badge-green">{a.ai_match_score}%</span></td>
                        <td>{a.notes || "—"}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" type="button" onClick={() => handleDeleteAllocation(a.id)}>
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Startup</th>
                      <th>Founder</th>
                      <th>Sector &amp; Stage</th>
                      <th>Program &amp; Cohort</th>
                      <th>Readiness</th>
                      <th>Quick Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unallocatedList.length === 0 ? (
                      <tr><td colSpan={6}>All startups in this filter have allocated mentors.</td></tr>
                    ) : (
                      unallocatedList.map((s) => (
                        <tr key={s.id}>
                          <td><strong>{s.name}</strong></td>
                          <td>{s.founder_name}</td>
                          <td>{s.sector} · {s.stage}</td>
                          <td>{s.program_name} · {s.cohort_name}</td>
                          <td><span className="badge badge-amber">{s.readiness_score}/100</span></td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                setAllocForm((f) => ({
                                  ...f,
                                  startup_id: s.id,
                                  program_name: s.program_name,
                                  cohort_name: s.cohort_name,
                                }));
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                            >
                              Allocate Mentor
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REGULAR MENTORSHIP */}
      {subTab === "regular" && (
        <div>
          <div className="tabs">
            <button className={`tab-btn ${regularView === "meetups" ? "active" : ""}`} type="button" onClick={() => setRegularView("meetups")}>
              Meetup Update, Views &amp; Action Plans
            </button>
            <button className={`tab-btn ${regularView === "stats" ? "active" : ""}`} type="button" onClick={() => setRegularView("stats")}>
              Statistics of Regular Mentors
            </button>
            <button className={`tab-btn ${regularView === "feedback" ? "active" : ""}`} type="button" onClick={() => setRegularView("feedback")}>
              Feedback Regular Mentorship
            </button>
          </div>

          {regularView === "meetups" && (
            <>
              <div className="card">
                <div className="card-header">
                  <h3>Startup &amp; Mentor — Log Meetup Update &amp; Action Plan</h3>
                </div>
                <form onSubmit={handleAddRegularSession} className="form-grid">
                  <div className="field">
                    <label>Startup</label>
                    <select value={sessionForm.startup_id} onChange={(e) => setSessionForm({ ...sessionForm, startup_id: e.target.value })}>
                      {startups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Mentor</label>
                    <select value={sessionForm.mentor_id} onChange={(e) => setSessionForm({ ...sessionForm, mentor_id: e.target.value })}>
                      {mentors.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Meetup Date</label>
                    <input type="date" required value={sessionForm.session_date} onChange={(e) => setSessionForm({ ...sessionForm, session_date: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Topic</label>
                    <input required value={sessionForm.topic} onChange={(e) => setSessionForm({ ...sessionForm, topic: e.target.value })} placeholder="e.g., GTM Channel Validation" />
                  </div>
                  <div className="field"><label>Attendance</label><select value={sessionForm.attendance} onChange={(e) => setSessionForm({ ...sessionForm, attendance: e.target.value })}><option>Attended</option><option>Partially Attended</option><option>No Show</option><option>Rescheduled</option><option>Not Recorded</option></select></div>
                  <div className="field"><label>Follow-up date</label><input type="date" value={sessionForm.follow_up_date} onChange={(e) => setSessionForm({ ...sessionForm, follow_up_date: e.target.value })} /></div>
                  <div className="field">
                    <label>Filled By Startup</label>
                    <textarea value={sessionForm.filled_by_startup} onChange={(e) => setSessionForm({ ...sessionForm, filled_by_startup: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Filled By Mentor</label>
                    <textarea value={sessionForm.filled_by_mentor} onChange={(e) => setSessionForm({ ...sessionForm, filled_by_mentor: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Filled By Incubator</label>
                    <textarea value={sessionForm.filled_by_incubator} onChange={(e) => setSessionForm({ ...sessionForm, filled_by_incubator: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Action Plans — Summary</label>
                    <textarea value={sessionForm.action_plan_summary} onChange={(e) => setSessionForm({ ...sessionForm, action_plan_summary: e.target.value })} />
                  </div>
                  <div className="field" style={{ gridColumn: "1 / -1" }}><label>Success notes / startup outcome</label><textarea value={sessionForm.success_notes} onChange={(e) => setSessionForm({ ...sessionForm, success_notes: e.target.value })} placeholder="What changed or progress was achieved after this session?" /></div>
                  <div>
                    <button className="btn btn-primary" type="submit"><Plus size={15} /> Save Meetup Update</button>
                  </div>
                </form>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3>Regular Mentorship Views (Startup / Mentor / Incubator / Action Plans)</h3>
                </div>
                <div style={{ display: "grid", gap: 14 }}>
                  {regularSessions.map((ses) => (
                    <div key={ses.id} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 14, background: "var(--surface-muted)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                        <div>
                          <strong>{ses.startup_name}</strong> ↔ <strong>{ses.mentor_name}</strong> · <span style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>{ses.session_date}</span>
                          <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--primary)" }}>{ses.topic}</div>
                          <div className="kpi-label">Attendance: {ses.attendance || "Not Recorded"} · Follow-up: {ses.follow_up_date || "Not set"}</div>
                        </div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <span className={`badge ${ses.action_status === "Completed" ? "badge-green" : "badge-amber"}`}>{ses.action_status}</span>
                          <button className="btn btn-outline btn-sm" type="button" onClick={() => setEditingSession({ ...ses })}>
                            <Edit3 size={13} /> Fill / Update Incubator &amp; Action Plan
                          </button>
                        </div>
                      </div>
                      <div className="grid-4">
                        <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.8rem" }}>
                          <strong>Filled By Startup (View)</strong>
                          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{ses.filled_by_startup || "Pending"}</p>
                        </div>
                        <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.8rem" }}>
                          <strong>Filled By Mentor (View)</strong>
                          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{ses.filled_by_mentor || "Pending"}</p>
                        </div>
                        <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.8rem" }}>
                          <strong>Filled By Incubator (Fill &amp; View)</strong>
                          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{ses.filled_by_incubator || "Pending incubator verification"}</p>
                        </div>
                        <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.8rem" }}>
                          <strong>Action Plans — Summary</strong>
                          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{ses.action_plan_summary || "No action plan added"}</p>
                        </div>
                        <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.8rem" }}>
                          <strong>Success Notes</strong>
                          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{ses.success_notes || "No outcome recorded"}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {regularView === "stats" && regularStats && (
            <div>
              <div className="grid-4" style={{ marginBottom: 16 }}>
                <div className="kpi-card">
                  <div className="kpi-label">Total Mentorship Meetups</div>
                  <div className="kpi-value">{regularStats.total_sessions}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Active Regular Mentors</div>
                  <div className="kpi-value">{regularStats.active_regular_mentors}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Completed Action Plans</div>
                  <div className="kpi-value">{regularStats.completed_action_plans}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Avg Startup / Mentor Rating</div>
                  <div className="kpi-value">{regularStats.avg_startup_rating} / {regularStats.avg_mentor_rating}</div>
                </div>
              </div>
              <div className="card">
                <div className="card-header"><h3>Sessions by Mentor</h3></div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Mentor Name</th><th>Regular Sessions Logged</th></tr>
                    </thead>
                    <tbody>
                      {(regularStats.sessions_by_mentor || []).map((row) => (
                        <tr key={row.mentor}><td><strong>{row.mentor}</strong></td><td>{row.sessions}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {regularView === "feedback" && (
            <div className="card">
              <div className="card-header"><h3>Feedback — Regular Mentorship</h3></div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Startup &amp; Mentor</th>
                      <th>Session Topic</th>
                      <th>Startup Rating</th>
                      <th>Mentor Rating</th>
                      <th>Feedback Summary</th>
                      <th>Success Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {regularSessions.map((ses) => (
                      <tr key={ses.id}>
                        <td><strong>{ses.startup_name}</strong><div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{ses.mentor_name}</div></td>
                        <td>{ses.topic}</td>
                        <td><span className="badge badge-green">{ses.startup_rating}/5</span></td>
                        <td><span className="badge badge-blue">{ses.mentor_rating}/5</span></td>
                        <td>{ses.feedback_notes || "No remarks recorded"}</td>
                        <td>{ses.success_notes || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {editingSession && (
        <div className="modal-backdrop" onClick={() => setEditingSession(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Update Incubator Notes &amp; Action Plan</h3>
            <form onSubmit={handleSaveSessionEdit} style={{ display: "grid", gap: 12 }}>
              <div className="field">
                <label>Filled By Incubator</label>
                <textarea value={editingSession.filled_by_incubator} onChange={(e) => setEditingSession({ ...editingSession, filled_by_incubator: e.target.value })} />
              </div>
              <div className="field">
                <label>Action Plans — Summary</label>
                <textarea value={editingSession.action_plan_summary} onChange={(e) => setEditingSession({ ...editingSession, action_plan_summary: e.target.value })} />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Action Status</label>
                  <select value={editingSession.action_status} onChange={(e) => setEditingSession({ ...editingSession, action_status: e.target.value })}>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
                <div className="field">
                  <label>Startup Rating (1-5)</label>
                  <input type="number" min="1" max="5" value={editingSession.startup_rating} onChange={(e) => setEditingSession({ ...editingSession, startup_rating: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label>Feedback Notes</label>
                <textarea value={editingSession.feedback_notes} onChange={(e) => setEditingSession({ ...editingSession, feedback_notes: e.target.value })} />
              </div>
              <div className="form-grid">
                <div className="field"><label>Attendance</label><select value={editingSession.attendance || "Not Recorded"} onChange={(e) => setEditingSession({ ...editingSession, attendance: e.target.value })}><option>Attended</option><option>Partially Attended</option><option>No Show</option><option>Rescheduled</option><option>Not Recorded</option></select></div>
                <div className="field"><label>Follow-up date</label><input type="date" value={editingSession.follow_up_date || ""} onChange={(e) => setEditingSession({ ...editingSession, follow_up_date: e.target.value })} /></div>
              </div>
              <div className="field"><label>Success notes</label><textarea value={editingSession.success_notes || ""} onChange={(e) => setEditingSession({ ...editingSession, success_notes: e.target.value })} /></div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button className="btn btn-outline" type="button" onClick={() => setEditingSession(null)}>Cancel</button>
                <button className="btn btn-primary" type="submit">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MentorConnectTracker;
