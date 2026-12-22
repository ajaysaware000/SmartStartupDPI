import React, { useEffect, useState } from "react";
import { Rocket, Eye, Send, Calendar, MessageSquare, Sparkles, CheckCircle2, UserCheck, Plus, Save, Trash2 } from "lucide-react";
import api from "../services/api";

const STARTUP_WORKSPACE_FIELDS = {
  milestones: [["milestone", "Milestone"], ["target_date", "Target date", "date"], ["progress", "Progress", "select", ["Not Started", "In Progress", "Completed", "Delayed"]], ["notes", "Progress notes", "textarea"]],
  documents: [["category", "Document category", "select", ["Business Plan", "Pitch Deck", "Incorporation Certificate", "DPIIT Recognition", "Financial Statements", "Product Documents", "IP Documents", "Other"]], ["document_url", "Document URL", "url"], ["verification", "Verification", "select", ["Pending", "Verified", "Rejected"]], ["expiry_date", "Expiry date", "date"]],
  funding: [["funding_stage", "Funding stage", "select", ["Pre-seed", "Seed", "Series A", "Series B", "Grant", "Other"]], ["amount_requested", "Funding requested (₹)", "number"], ["amount_received", "Funding received (₹)", "number"], ["investor", "Investor"], ["funding_date", "Funding date", "date"], ["notes", "Funding notes", "textarea"]],
  support: [["support_type", "Support type", "select", ["Government scheme", "Grant", "Legal", "Technical", "Marketing", "Infrastructure", "Training / Workshop", "Other"]], ["provider", "Provider / incubator"], ["request_date", "Date", "date"], ["details", "Details", "textarea"]],
  performance: [["revenue_growth", "Revenue growth"], ["team_size", "Team size", "number"], ["customer_growth", "Customer growth"], ["funding_progress", "Funding progress"], ["product_progress", "Product progress", "textarea"], ["markets_entered", "Markets entered"], ["jobs_created", "Jobs created", "number"]],
  ai_evaluation: [["business_description", "Business description", "textarea"], ["market_opportunity", "Market opportunity", "textarea"], ["main_risks", "Main risks", "textarea"], ["funding_need", "Funding need (₹)", "number"]],
};

function StartupPortal({ startupId: initialStartupId, initialTab = "overview" }) {
  const [startups, setStartups] = useState([]);
  const [selectedStartupId, setSelectedStartupId] = useState(initialStartupId || 1);
  const [dashboard, setDashboard] = useState(null);
  const [subTab, setSubTab] = useState(initialTab);
  const [startupProfile, setStartupProfile] = useState({});
  const [workspaceRecords, setWorkspaceRecords] = useState([]);
  const [workspaceForm, setWorkspaceForm] = useState({ title: "", status: "Active", data: {} });
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [profileSaved, setProfileSaved] = useState(false);

  const [detailMentor, setDetailMentor] = useState(null);
  const [eoiModalMentor, setEoiModalMentor] = useState(null);
  const [eoiForm, setEoiForm] = useState({
    preferred_topic: "",
    eoi_message: "",
    initial_connect_date: "2026-12-23",
    meeting_link: "https://meet.jit.si/SmartStartupDPI-InitialConnect",
  });

  const [editingEoi, setEditingEoi] = useState(null);
  const [meetingForm, setMeetingForm] = useState({
    mentor_id: "",
    title: "",
    appointment_date: "2026-12-26",
    appointment_time: "04:00 PM",
    meeting_link: "https://meet.jit.si/SmartStartupDPI-StartupMeeting",
    agenda: "",
  });

  const loadStartups = async () => {
    const res = await api.get("/api/startups");
    setStartups(res.data || []);
    if (!initialStartupId && res.data?.length) {
      setSelectedStartupId(res.data[0].id);
    }
  };

  const loadDashboard = async (id) => {
    if (!id) return;
    const res = await api.get(`/api/portals/startup/${id}/dashboard`);
    setDashboard(res.data);
    setStartupProfile((profile) => ({
      ...profile,
      startup_name: res.data.startup.name || "",
      founder_name: res.data.startup.founder_name || "",
      email: res.data.startup.email || "",
      sector: res.data.startup.sector || "",
      stage: res.data.startup.stage || "",
      city: res.data.startup.district || "",
      incubator_name: res.data.startup.incubator_name || "",
      description: res.data.startup.problem_statement || "",
      funding_required: res.data.startup.ask_amount || "",
      status: res.data.startup.status || "Active",
    }));
    if (res.data?.mentor_directory?.length && !meetingForm.mentor_id) {
      setMeetingForm((f) => ({ ...f, mentor_id: res.data.mentor_directory[0].id }));
    }
  };

  useEffect(() => {
    loadStartups();
  }, []);

  useEffect(() => {
    loadDashboard(selectedStartupId);
  }, [selectedStartupId]);

  useEffect(() => { setSubTab(initialTab); }, [initialTab]);

  useEffect(() => {
    if (!selectedStartupId) return;
    if (subTab === "profile") {
      api.get(`/api/portals/startup/${selectedStartupId}/workspace/profile`).then((res) => {
        if (res.data?.[0]?.data) setStartupProfile((profile) => ({ ...profile, ...res.data[0].data }));
      }).catch(() => {});
    } else if (STARTUP_WORKSPACE_FIELDS[subTab]) {
      api.get(`/api/portals/startup/${selectedStartupId}/workspace/${subTab}`)
        .then((res) => setWorkspaceRecords(res.data || []))
        .catch(() => setWorkspaceRecords([]));
      setWorkspaceForm({ title: "", status: "Active", data: {} });
      setEditingRecordId(null);
    }
  }, [subTab, selectedStartupId]);

  const saveProfile = async (e) => {
    e.preventDefault();
    await api.patch(`/api/portals/startup/${selectedStartupId}/profile`, { data: startupProfile });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
    loadDashboard(selectedStartupId);
  };

  const saveWorkspaceRecord = async (e) => {
    e.preventDefault();
    const title = workspaceForm.title.trim() || String(workspaceForm.data.milestone || workspaceForm.data.category || workspaceForm.data.support_type || workspaceForm.data.funding_stage || workspaceForm.data.business_description || "Startup record").slice(0, 200);
    const payload = { ...workspaceForm, title };
    if (editingRecordId) await api.patch(`/api/portals/startup/${selectedStartupId}/workspace-records/${editingRecordId}`, payload);
    else await api.post(`/api/portals/startup/${selectedStartupId}/workspace/${subTab}`, payload);
    const res = await api.get(`/api/portals/startup/${selectedStartupId}/workspace/${subTab}`);
    setWorkspaceRecords(res.data || []);
    setWorkspaceForm({ title: "", status: "Active", data: {} });
    setEditingRecordId(null);
  };

  const deleteWorkspaceRecord = async (id) => {
    await api.delete(`/api/portals/startup/${selectedStartupId}/workspace-records/${id}`);
    setWorkspaceRecords((rows) => rows.filter((item) => item.id !== id));
  };

  const handleSubmitEOI = async (e) => {
    e.preventDefault();
    if (!eoiModalMentor) return;
    await api.post("/api/portals/startup/eoi", {
      startup_id: Number(selectedStartupId),
      mentor_id: eoiModalMentor.id,
      ...eoiForm,
    });
    setEoiModalMentor(null);
    setEoiForm({
      preferred_topic: "",
      eoi_message: "",
      initial_connect_date: "2026-12-23",
      meeting_link: "https://meet.jit.si/SmartStartupDPI-InitialConnect",
    });
    loadDashboard(selectedStartupId);
    setSubTab("eoi");
  };

  const handleUpdateEOI = async (e) => {
    e.preventDefault();
    if (!editingEoi) return;
    await api.patch(`/api/portals/startup/eoi/${editingEoi.id}`, {
      preferred_topic: editingEoi.preferred_topic,
      eoi_message: editingEoi.eoi_message,
      initial_connect_organized: editingEoi.initial_connect_organized,
      initial_connect_date: editingEoi.initial_connect_date,
      meeting_link: editingEoi.meeting_link,
      startup_views: editingEoi.startup_views,
      eoi_status: editingEoi.eoi_status,
    });
    setEditingEoi(null);
    loadDashboard(selectedStartupId);
  };

  const handleScheduleMeeting = async (e) => {
    e.preventDefault();
    await api.post("/api/portals/appointments", {
      startup_id: Number(selectedStartupId),
      mentor_id: Number(meetingForm.mentor_id),
      title: meetingForm.title,
      appointment_date: meetingForm.appointment_date,
      appointment_time: meetingForm.appointment_time,
      meeting_link: meetingForm.meeting_link,
      agenda: meetingForm.agenda,
      status: "Scheduled",
      created_by_role: "startup",
    });
    setMeetingForm((f) => ({ ...f, title: "", agenda: "" }));
    loadDashboard(selectedStartupId);
  };

  if (!dashboard) {
    return <div className="card">Loading Startup Dashboard...</div>;
  }

  const { startup, mentor_directory, eois, allocated_mentors, appointments, suggestions_from_mentors } = dashboard;
  const mentor1 = allocated_mentors.find((a) => a.mentor_slot === "Mentor 1") || allocated_mentors[0];
  const mentor2 = allocated_mentors.find((a) => a.mentor_slot === "Mentor 2") || allocated_mentors[1];
  const pendingEoiCount = eois.filter((eoi) => !["Accepted", "Declined", "Initial Connect Done"].includes(eoi.eoi_status)).length;
  const scheduledMeetingCount = appointments.filter((appointment) => appointment.status === "Scheduled").length;

  return (
    <div>
      {/* Startup Dashboard Header */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <span className="badge badge-blue"><Rocket size={13} /> Startup Management Workspace</span>
            <h2 style={{ margin: "6px 0 4px" }}>{startup.name}</h2>
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              Founder: <strong>{startup.founder_name}</strong> · {startup.sector} · {startup.stage} · {startup.incubator_name}
            </div>
          </div>
          {!initialStartupId && (
            <div className="field">
              <label>Switch Startup Account</label>
              <select value={selectedStartupId} onChange={(e) => setSelectedStartupId(Number(e.target.value))}>
                {startups.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.founder_name})</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid-4" style={{ marginTop: 14 }}>
          <div className="kpi-card">
            <div className="kpi-label">AI Readiness Score</div>
            <div className="kpi-value">{startup.readiness_score}/100</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Allocated Mentors</div>
            <div className="kpi-value">{allocated_mentors.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Pending Mentor EOIs</div>
            <div className="kpi-value">{pendingEoiCount}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Scheduled Meetings</div>
            <div className="kpi-value">{scheduledMeetingCount}</div>
          </div>
        </div>
      </div>

      {/* Startup management sections */}
      <div className="tabs">
        <button className={`tab-btn ${subTab === "overview" ? "active" : ""}`} type="button" onClick={() => setSubTab("overview")}>Overview</button>
        <button className={`tab-btn ${subTab === "profile" ? "active" : ""}`} type="button" onClick={() => setSubTab("profile")}>Company Profile</button>
        <button className={`tab-btn ${subTab === "mentors" ? "active" : ""}`} type="button" onClick={() => setSubTab("mentors")}>
          Mentor Connect
        </button>
        <button className={`tab-btn ${subTab === "eoi" ? "active" : ""}`} type="button" onClick={() => setSubTab("eoi")}>
          Startup EOI ({eois.length})
        </button>
        <button className={`tab-btn ${subTab === "schedule" ? "active" : ""}`} type="button" onClick={() => setSubTab("schedule")}>
          Meetings ({appointments.length})
        </button>
        <button className={`tab-btn ${subTab === "allocated" ? "active" : ""}`} type="button" onClick={() => setSubTab("allocated")}>
          Mentor Portfolio ({allocated_mentors.length})
        </button>
        <button className={`tab-btn ${subTab === "milestones" ? "active" : ""}`} type="button" onClick={() => setSubTab("milestones")}>Milestones</button>
        <button className={`tab-btn ${subTab === "documents" ? "active" : ""}`} type="button" onClick={() => setSubTab("documents")}>Documents</button>
        <button className={`tab-btn ${subTab === "funding" ? "active" : ""}`} type="button" onClick={() => setSubTab("funding")}>Funding</button>
        <button className={`tab-btn ${subTab === "support" ? "active" : ""}`} type="button" onClick={() => setSubTab("support")}>Incubator &amp; Support</button>
        <button className={`tab-btn ${subTab === "performance" ? "active" : ""}`} type="button" onClick={() => setSubTab("performance")}>Performance &amp; Reports</button>
        <button className={`tab-btn ${subTab === "ai_evaluation" ? "active" : ""}`} type="button" onClick={() => setSubTab("ai_evaluation")}>AI Evaluation</button>
        <button className={`tab-btn ${subTab === "notifications" ? "active" : ""}`} type="button" onClick={() => setSubTab("notifications")}>Notifications ({(dashboard.notifications || []).filter((n) => !n.is_read).length})</button>
      </div>

      {subTab === "overview" && <div className="grid-2">
        <div className="card"><h3>Startup overview</h3><p><strong>{startup.name}</strong> is at the <strong>{startup.stage}</strong> stage in {startup.sector}.</p><p>Incubator: {startup.incubator_name || "Not assigned yet"}</p><p>Funding request: {startup.ask_amount || "Not added"}</p></div>
        <div className="card"><h3>Next steps</h3><ul><li>Keep your company profile up to date.</li><li>Record milestones and upload document links for review.</li><li>Use Mentor Connect to send an EOI to a suitable mentor.</li><li>Update funding and support records as they change.</li></ul></div>
      </div>}

      {subTab === "profile" && <div className="card">
        <div className="card-header"><h3>Company Profile</h3>{profileSaved && <span className="badge badge-green"><CheckCircle2 size={13} /> Saved</span>}</div>
        <form className="form-grid" onSubmit={saveProfile}>
          {[
            ["startup_name", "Startup name"], ["founder_name", "Founder name"], ["email", "Email address", "email"], ["contact_number", "Contact number", "tel"],
            ["website", "Website", "url"], ["logo_url", "Logo URL", "url"], ["sector", "Sector"], ["industry", "Industry"], ["city", "City"], ["state", "State"],
            ["establishment_year", "Year established", "number"], ["team_size", "Team size", "number"], ["registration_number", "Registration number"], ["dpiit_number", "DPIIT recognition number"],
            ["incubator_name", "Incubator"], ["funding_required", "Funding required"],
          ].map(([key, label, type = "text"]) => <div className="field" key={key}><label>{label}</label><input type={type} value={startupProfile[key] || ""} onChange={(e) => setStartupProfile({ ...startupProfile, [key]: e.target.value })} /></div>)}
          <div className="field"><label>Startup stage</label><select value={startupProfile.stage || ""} onChange={(e) => setStartupProfile({ ...startupProfile, stage: e.target.value })}>{["Idea Stage", "Validation Stage", "Prototype Stage", "MVP Stage", "Early Revenue Stage", "Growth Stage", "Expansion Stage"].map((s) => <option key={s}>{s}</option>)}</select></div>
          <div className="field"><label>Status</label><select value={startupProfile.status || "Active"} onChange={(e) => setStartupProfile({ ...startupProfile, status: e.target.value })}>{["Pending Review", "Active", "Under Review", "Approved", "Rejected", "Additional Information Required"].map((s) => <option key={s}>{s}</option>)}</select></div>
          <div className="field" style={{ gridColumn: "1 / -1" }}><label>Co-founder details</label><textarea value={startupProfile.cofounders || ""} onChange={(e) => setStartupProfile({ ...startupProfile, cofounders: e.target.value })} /></div>
          <div className="field" style={{ gridColumn: "1 / -1" }}><label>Startup description</label><textarea value={startupProfile.description || ""} onChange={(e) => setStartupProfile({ ...startupProfile, description: e.target.value })} /></div>
          <button className="btn btn-primary" type="submit"><Save size={15} /> Save company profile</button>
        </form>
      </div>}

      {STARTUP_WORKSPACE_FIELDS[subTab] && <div>
        {subTab === "ai_evaluation" && <div className="card"><div className="card-header"><h3><Sparkles size={17} /> AI Startup Evaluation</h3></div><p>Current platform readiness score: <strong>{startup.readiness_score}/100</strong>. Add your business details below to keep an evaluation record for review.</p><p style={{ color: "var(--text-muted)" }}>This section stores evaluation inputs; it does not generate an external AI assessment.</p></div>}
        <form className="card form-grid" onSubmit={saveWorkspaceRecord}>
          <h3 style={{ gridColumn: "1 / -1", marginTop: 0 }}>{editingRecordId ? "Update record" : `Add ${subTab.replaceAll("_", " ")} record`}</h3>
          <div className="field"><label>Record title</label><input value={workspaceForm.title} onChange={(e) => setWorkspaceForm({ ...workspaceForm, title: e.target.value })} placeholder="Optional; a title can be generated from the fields" /></div>
          <div className="field"><label>Status</label><select value={workspaceForm.status} onChange={(e) => setWorkspaceForm({ ...workspaceForm, status: e.target.value })}>{["Active", "Pending", "Under Review", "Approved", "Verified", "Rejected", "In Progress", "Completed", "Delayed"].map((s) => <option key={s}>{s}</option>)}</select></div>
          {STARTUP_WORKSPACE_FIELDS[subTab].map(([key, label, type = "text", options]) => <div className="field" key={key}><label>{label}</label>{type === "textarea" ? <textarea value={workspaceForm.data[key] || ""} onChange={(e) => setWorkspaceForm({ ...workspaceForm, data: { ...workspaceForm.data, [key]: e.target.value } })} /> : type === "select" ? <select value={workspaceForm.data[key] || ""} onChange={(e) => setWorkspaceForm({ ...workspaceForm, data: { ...workspaceForm.data, [key]: e.target.value } })}><option value="">Select</option>{options.map((option) => <option key={option}>{option}</option>)}</select> : <input type={type} value={workspaceForm.data[key] || ""} onChange={(e) => setWorkspaceForm({ ...workspaceForm, data: { ...workspaceForm.data, [key]: e.target.value } })} />}</div>)}
          <div style={{ display: "flex", gap: 8, gridColumn: "1 / -1" }}><button className="btn btn-primary" type="submit"><Plus size={15} /> {editingRecordId ? "Save changes" : "Add record"}</button>{editingRecordId && <button className="btn btn-outline" type="button" onClick={() => { setEditingRecordId(null); setWorkspaceForm({ title: "", status: "Active", data: {} }); }}>Cancel</button>}</div>
        </form>
        <div className="card"><h3>Saved records</h3>{workspaceRecords.length === 0 ? <p>No records yet.</p> : <div className="grid-2">{workspaceRecords.map((item) => <article className="kpi-card" key={item.id}><div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><div><strong>{item.title}</strong><div className="kpi-label">{item.status}</div></div><div style={{ display: "flex", gap: 5 }}><button className="btn btn-outline btn-sm" type="button" onClick={() => { setEditingRecordId(item.id); setWorkspaceForm({ title: item.title, status: item.status, data: item.data || {} }); }}>Edit</button><button className="btn btn-danger btn-sm" type="button" onClick={() => deleteWorkspaceRecord(item.id)} aria-label="Delete record"><Trash2 size={14} /></button></div></div><dl>{Object.entries(item.data || {}).filter(([, value]) => value !== "" && value != null).map(([key, value]) => <div key={key}><dt className="kpi-label">{key.replaceAll("_", " ")}</dt><dd style={{ marginLeft: 0 }}>{String(value)}</dd></div>)}</dl></article>)}</div>}</div>
      </div>}

      {subTab === "notifications" && <div className="card"><h3>Notifications</h3>{(dashboard.notifications || []).length === 0 ? <p>No notifications yet.</p> : dashboard.notifications.map((notification) => <article className="kpi-card" key={notification.id} style={{ marginBottom: 10 }}><strong>{notification.title}</strong><p>{notification.message}</p>{!notification.is_read && <button type="button" className="btn btn-outline btn-sm" onClick={async () => { await api.patch(`/api/portals/notifications/${notification.id}/read`); loadDashboard(selectedStartupId); }}>Mark as read</button>}</article>)}</div>}

      {/* 1. LIST OF MENTORS & DETAIL + EOI FEW MENTOR */}
      {subTab === "mentors" && (
        <div className="grid-2">
          {mentor_directory.map((m) => (
            <div className="card" key={m.id} style={{ marginBottom: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div>
                  <h3 style={{ margin: "0 0 2px" }}>{m.name}</h3>
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{m.title} · {m.organization}</div>
                </div>
                <span className="badge badge-green"><Sparkles size={12} /> {m.ai_match_score}% AI Match</span>
              </div>
              <p style={{ fontSize: "0.83rem", margin: "10px 0 6px" }}><strong>Expertise:</strong> {m.expertise}</p>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", margin: "0 0 12px" }}>{m.ai_match_reason}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn btn-outline btn-sm" type="button" onClick={() => setDetailMentor(m)}>
                  <Eye size={14} /> Mentor Details — View
                </button>
                <button className="btn btn-primary btn-sm" type="button" onClick={() => setEoiModalMentor(m)}>
                  <Send size={14} /> EOI Few Mentor
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. INITIAL CONNECT ORGANIZED, UPDATE YOUR VIEWS & UPDATE EOI */}
      {subTab === "eoi" && (
        <div className="card">
          <div className="card-header">
            <h3>Mentor Initial Connect Organized · Update Your Views · Update EOI</h3>
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            {eois.map((eoi) => (
              <div key={eoi.id} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 14, background: "var(--surface-muted)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <strong>{eoi.mentor_name}</strong> <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>({eoi.mentor_expertise})</span>
                    <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--primary)", marginTop: 2 }}>{eoi.preferred_topic}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span className={`badge ${eoi.initial_connect_organized ? "badge-green" : "badge-amber"}`}>
                      {eoi.initial_connect_organized ? "Initial Connect Organized" : "Initial Connect Pending"}
                    </span>
                    <span className="badge badge-blue">{eoi.eoi_status}</span>
                    <button className="btn btn-outline btn-sm" type="button" onClick={() => setEditingEoi({ ...eoi })}>
                      Update Your Views / Update EOI
                    </button>
                  </div>
                </div>
                <div className="grid-2" style={{ marginTop: 10 }}>
                  <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.82rem" }}>
                    <strong>EOI Message &amp; Connect Date ({eoi.initial_connect_date || "TBD"}):</strong>
                    <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{eoi.eoi_message}</p>
                  </div>
                  <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.82rem" }}>
                    <strong>Startup Views:</strong>
                    <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{eoi.startup_views || "Click 'Update Your Views / Update EOI' to record your reflections."}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. MEETING SCHEDULE */}
      {subTab === "schedule" && (
        <div>
          <div className="card">
            <div className="card-header"><h3><Calendar size={17} style={{ verticalAlign: "middle", marginRight: 6 }} />Schedule Meeting with Mentor</h3></div>
            <form onSubmit={handleScheduleMeeting} className="form-grid">
              <div className="field">
                <label>Select Mentor</label>
                <select value={meetingForm.mentor_id} onChange={(e) => setMeetingForm({ ...meetingForm, mentor_id: e.target.value })}>
                  {mentor_directory.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Meeting Title</label>
                <input required value={meetingForm.title} onChange={(e) => setMeetingForm({ ...meetingForm, title: e.target.value })} placeholder="e.g., GTM Milestone Check-in" />
              </div>
              <div className="field">
                <label>Date</label>
                <input type="date" required value={meetingForm.appointment_date} onChange={(e) => setMeetingForm({ ...meetingForm, appointment_date: e.target.value })} />
              </div>
              <div className="field">
                <label>Time</label>
                <input required value={meetingForm.appointment_time} onChange={(e) => setMeetingForm({ ...meetingForm, appointment_time: e.target.value })} />
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Agenda</label>
                <input value={meetingForm.agenda} onChange={(e) => setMeetingForm({ ...meetingForm, agenda: e.target.value })} placeholder="Topics to cover..." />
              </div>
              <div>
                <button className="btn btn-primary" type="submit"><Plus size={15} /> Book Meeting</button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-header"><h3>Upcoming &amp; Scheduled Meetings</h3></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Mentor</th><th>Title &amp; Agenda</th><th>Date &amp; Time</th><th>Link</th><th>Status</th></tr></thead>
                <tbody>
                  {appointments.map((ap) => (
                    <tr key={ap.id}>
                      <td><strong>{ap.mentor_name}</strong></td>
                      <td><strong>{ap.title}</strong><div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{ap.agenda}</div></td>
                      <td>{ap.appointment_date} · {ap.appointment_time}</td>
                      <td>{ap.meeting_link ? <a href={ap.meeting_link} target="_blank" rel="noreferrer">Join</a> : "—"}</td>
                      <td><span className="badge badge-blue">{ap.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. SUGGESTION FROM MENTORS */}
      {subTab === "suggestions" && (
        <div className="card">
          <div className="card-header"><h3><MessageSquare size={17} style={{ verticalAlign: "middle", marginRight: 6 }} />Suggestion from Mentors</h3></div>
          {suggestions_from_mentors.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>No mentor suggestions posted for this startup yet.</p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {suggestions_from_mentors.map((sg) => (
                <div key={sg.id} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 14, background: "var(--surface-muted)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <strong>{sg.mentor_name}</strong>
                    <span className="badge badge-green">{sg.category}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.88rem" }}>{sg.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. ALLOCATED MENTORS: MENTOR 1 & MENTOR 2 */}
      {subTab === "allocated" && (
        <div className="grid-2">
          {[
            { label: "Mentor 1 (Primary Mentor)", data: mentor1 },
            { label: "Mentor 2 (Secondary / Domain Mentor)", data: mentor2 },
          ].map((slot) => (
            <div className="card" key={slot.label}>
              <div className="card-header">
                <h3><UserCheck size={17} color="#0f766e" style={{ verticalAlign: "middle", marginRight: 6 }} />{slot.label}</h3>
              </div>
              {slot.data && slot.data.mentor ? (
                <div>
                  <h4 style={{ margin: "0 0 4px" }}>{slot.data.mentor.name}</h4>
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 10 }}>
                    {slot.data.mentor.title} · {slot.data.mentor.organization}
                  </div>
                  <p style={{ fontSize: "0.84rem", margin: "4px 0" }}><strong>Expertise:</strong> {slot.data.mentor.expertise}</p>
                  <p style={{ fontSize: "0.84rem", margin: "4px 0" }}><strong>Availability:</strong> {slot.data.mentor.availability}</p>
                  <p style={{ fontSize: "0.84rem", margin: "4px 0" }}><strong>Allocation Notes:</strong> {slot.data.notes}</p>
                  <span className="badge badge-green" style={{ marginTop: 8 }}>AI Match: {slot.data.ai_match_score}%</span>
                </div>
              ) : (
                <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                  Not allocated yet. Submit an EOI from the Mentor Directory or contact your Incubator coordinator.
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* MODAL: MENTOR DETAILS - VIEW */}
      {detailMentor && (
        <div className="modal-backdrop" onClick={() => setDetailMentor(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>{detailMentor.name} — Mentor Details</h3>
            <p><strong>Role:</strong> {detailMentor.title} at {detailMentor.organization}</p>
            <p><strong>Expertise:</strong> {detailMentor.expertise}</p>
            <p><strong>Areas of Interest:</strong> {detailMentor.areas_of_interest}</p>
            <p><strong>Experience:</strong> {detailMentor.experience_years} years</p>
            <p><strong>Availability:</strong> {detailMentor.availability}</p>
            <p><strong>Bio:</strong> {detailMentor.bio}</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button className="btn btn-outline" type="button" onClick={() => setDetailMentor(null)}>Close</button>
              <button className="btn btn-primary" type="button" onClick={() => { setEoiModalMentor(detailMentor); setDetailMentor(null); }}>
                Submit EOI
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EOI FEW MENTOR */}
      {eoiModalMentor && (
        <div className="modal-backdrop" onClick={() => setEoiModalMentor(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Submit EOI to {eoiModalMentor.name}</h3>
            <form onSubmit={handleSubmitEOI} style={{ display: "grid", gap: 12 }}>
              <div className="field">
                <label>Preferred Mentorship Topic</label>
                <input required value={eoiForm.preferred_topic} onChange={(e) => setEoiForm({ ...eoiForm, preferred_topic: e.target.value })} placeholder="e.g., GTM Strategy & Enterprise Sales" />
              </div>
              <div className="field">
                <label>Expression of Interest (EOI) Message</label>
                <textarea required value={eoiForm.eoi_message} onChange={(e) => setEoiForm({ ...eoiForm, eoi_message: e.target.value })} placeholder="Explain why you want to connect with this mentor..." />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Proposed Initial Connect Date</label>
                  <input type="date" value={eoiForm.initial_connect_date} onChange={(e) => setEoiForm({ ...eoiForm, initial_connect_date: e.target.value })} />
                </div>
                <div className="field">
                  <label>Meeting Link</label>
                  <input value={eoiForm.meeting_link} onChange={(e) => setEoiForm({ ...eoiForm, meeting_link: e.target.value })} />
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button className="btn btn-outline" type="button" onClick={() => setEoiModalMentor(null)}>Cancel</button>
                <button className="btn btn-primary" type="submit">Send EOI</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: UPDATE YOUR VIEWS & UPDATE EOI */}
      {editingEoi && (
        <div className="modal-backdrop" onClick={() => setEditingEoi(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Update Views &amp; Update EOI ({editingEoi.mentor_name})</h3>
            <form onSubmit={handleUpdateEOI} style={{ display: "grid", gap: 12 }}>
              <div className="field">
                <label>Preferred Topic</label>
                <input value={editingEoi.preferred_topic} onChange={(e) => setEditingEoi({ ...editingEoi, preferred_topic: e.target.value })} />
              </div>
              <div className="field">
                <label>Update EOI Message</label>
                <textarea value={editingEoi.eoi_message} onChange={(e) => setEditingEoi({ ...editingEoi, eoi_message: e.target.value })} />
              </div>
              <div className="field">
                <label>Update Your Views (Post-Connect Notes)</label>
                <textarea value={editingEoi.startup_views} onChange={(e) => setEditingEoi({ ...editingEoi, startup_views: e.target.value })} placeholder="Share your key takeaways from the initial mentor connect..." />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Initial Connect Date</label>
                  <input type="date" value={editingEoi.initial_connect_date} onChange={(e) => setEditingEoi({ ...editingEoi, initial_connect_date: e.target.value })} />
                </div>
                <div className="field">
                  <label>EOI Status</label>
                  <select value={editingEoi.eoi_status} onChange={(e) => setEditingEoi({ ...editingEoi, eoi_status: e.target.value })}>
                    <option value="Submitted">Submitted</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Initial Connect Done">Initial Connect Done</option>
                    <option value="Accepted">Accepted</option>
                  </select>
                </div>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", fontWeight: 600 }}>
                <input type="checkbox" checked={editingEoi.initial_connect_organized} onChange={(e) => setEditingEoi({ ...editingEoi, initial_connect_organized: e.target.checked })} />
                Mentor Initial Connect Organized
              </label>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button className="btn btn-outline" type="button" onClick={() => setEditingEoi(null)}>Cancel</button>
                <button className="btn btn-primary" type="submit">Save Updates</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StartupPortal;
