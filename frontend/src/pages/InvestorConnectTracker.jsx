import React, { useEffect, useState } from "react";
import { BriefcaseBusiness, CalendarDays, BarChart3, Plus, CheckCircle2, Edit3 } from "lucide-react";
import api from "../services/api";

function InvestorConnectTracker() {
  const [subTab, setSubTab] = useState("connect"); // connect | followups | directory | opportunities | matching | pipeline
  const [followupView, setFollowupView] = useState("meetups"); // meetups | stats | feedback

  const [cohorts, setCohorts] = useState([]);
  const [startups, setStartups] = useState([]);
  const [investors, setInvestors] = useState([]);
  const [investorDirectoryEdits, setInvestorDirectoryEdits] = useState({});
  const [investorMatches, setInvestorMatches] = useState([]);
  const [selectedMatchInvestorId, setSelectedMatchInvestorId] = useState("");
  const [directoryMessage, setDirectoryMessage] = useState("");
  const [editingDealId, setEditingDealId] = useState(null);
  const [selectedProgram, setSelectedProgram] = useState("");
  const [selectedCohort, setSelectedCohort] = useState("");

  const [activities, setActivities] = useState([]);
  const [startupStatuses, setStartupStatuses] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [stats, setStats] = useState(null);
  const [editingFollowup, setEditingFollowup] = useState(null);
  const [dealForm, setDealForm] = useState({
    program_name: "State Seed Accelerator", cohort_name: "Cohort 2026-Q4", startup_id: "", investor_id: "",
    discussion_brief: "", status: "Interest", funding_requested: "", funding_committed: "", funding_date: "", outcome: "",
  });

  const [activityForm, setActivityForm] = useState({
    program_name: "State Seed Accelerator",
    cohort_name: "Cohort 2026-Q4",
    title: "",
    brief: "",
    date: "2026-12-26",
    schedule_time: "02:30 PM",
    meeting_link: "https://meet.jit.si/SmartStartupDPI-PitchUp",
    application_deadline: "",
    investment_range: "",
    investment_stage: "",
    investor_theme: "",
    investor_links: "",
    eoi_application_link: "",
    pitchup_organized: false,
  });

  const [statusForm, setStatusForm] = useState({
    program_name: "State Seed Accelerator",
    cohort_name: "Cohort 2026-Q4",
    startup_id: "",
    investor_id: "",
    discussion_brief: "",
    status: "Pitch Scheduled",
  });

  const [followupForm, setFollowupForm] = useState({
    program_name: "State Seed Accelerator",
    cohort_name: "Cohort 2026-Q4",
    startup_id: "",
    investor_id: "",
    meetup_date: "2026-12-16",
    topic: "",
    filled_by_startup: "",
    filled_by_investor: "",
    filled_by_incubator: "",
    action_plan_summary: "",
    investor_feedback: "",
    investor_rating: 5,
    startup_feedback: "",
    startup_rating: 5,
    discussion_notes: "",
    next_action: "",
    follow_up_date: "",
  });

  const loadRefs = async () => {
    const [cRes, sRes, iRes] = await Promise.all([
      api.get("/api/cohorts"),
      api.get("/api/startups"),
      api.get("/api/investors"),
    ]);
    setCohorts(cRes.data || []);
    setStartups(sRes.data || []);
    setInvestors(iRes.data || []);
    setInvestorDirectoryEdits(Object.fromEntries((iRes.data || []).map((investor) => [investor.id, {
      investor_type: investor.investor_type || "Angel Investor",
      thesis_sectors: investor.thesis_sectors || "",
      ticket_size: investor.ticket_size || "",
      stage_focus: investor.stage_focus || "",
      location: investor.location || "",
      profile_links: investor.profile_links || "",
      status: investor.status || "Active",
    }])));
    if (iRes.data?.length && !selectedMatchInvestorId) setSelectedMatchInvestorId(String(iRes.data[0].id));
    if (sRes.data?.length && !statusForm.startup_id) {
      setStatusForm((f) => ({ ...f, startup_id: sRes.data[0].id }));
      setFollowupForm((f) => ({ ...f, startup_id: sRes.data[0].id }));
      setDealForm((f) => ({ ...f, startup_id: sRes.data[0].id }));
    }
    if (iRes.data?.length && !statusForm.investor_id) {
      setStatusForm((f) => ({ ...f, investor_id: iRes.data[0].id }));
      setFollowupForm((f) => ({ ...f, investor_id: iRes.data[0].id }));
      setDealForm((f) => ({ ...f, investor_id: iRes.data[0].id }));
    }
  };

  const loadData = async () => {
    const params = {};
    if (selectedProgram) params.program_name = selectedProgram;
    if (selectedCohort) params.cohort_name = selectedCohort;
    const [aRes, sRes, fRes, mRes] = await Promise.all([
      api.get("/api/investor-tracker/activities", { params }),
      api.get("/api/investor-tracker/startup-statuses", { params }),
      api.get("/api/investor-tracker/followups"),
      api.get("/api/investor-tracker/matches"),
    ]);
    setActivities(aRes.data || []);
    setStartupStatuses(sRes.data || []);
    setFollowups(fRes.data?.followups || []);
    setStats(fRes.data?.statistics || null);
    setInvestorMatches(mRes.data || []);
  };

  useEffect(() => {
    loadRefs();
  }, []);

  useEffect(() => {
    loadData();
  }, [selectedProgram, selectedCohort]);

  const programs = [...new Set(cohorts.map((c) => c.program_name))];
  const cohortNames = [...new Set(cohorts.map((c) => c.cohort_name))];
  const activeInvestorCount = investors.filter((investor) => (investor.status || "Active").toLowerCase() === "active").length;
  const pendingInvestorCount = startupStatuses.filter((deal) => ["Interest", "Shortlisted", "Pitch Scheduled"].includes(deal.status)).length;
  const completedDealCount = startupStatuses.filter((deal) => deal.status === "Funded").length;
  const inProgressDealCount = startupStatuses.filter((deal) => !["Funded", "Passed"].includes(deal.status)).length;
  const fundingFacilitated = startupStatuses.reduce((sum, deal) => sum + (deal.status === "Funded" ? Number(deal.funding_committed || 0) : 0), 0);
  const selectedInvestorMatches = investorMatches.filter((match) => String(match.investor_id) === String(selectedMatchInvestorId));

  const handleAddActivity = async (e) => {
    e.preventDefault();
    await api.post("/api/investor-tracker/activities", {
      ...activityForm,
      status: activityForm.pitchup_organized ? "Organized" : "Planned",
    });
    setActivityForm((f) => ({ ...f, title: "", brief: "" }));
    loadData();
  };

  const togglePitchup = async (act) => {
    const next = !act.pitchup_organized;
    await api.patch(`/api/investor-tracker/activities/${act.id}`, {
      pitchup_organized: next,
      status: next ? "Organized" : "Planned",
    });
    loadData();
  };

  const handleAddStartupStatus = async (e) => {
    e.preventDefault();
    await api.post("/api/investor-tracker/startup-statuses", {
      ...statusForm,
      startup_id: Number(statusForm.startup_id),
      investor_id: Number(statusForm.investor_id),
    });
    setStatusForm((f) => ({ ...f, discussion_brief: "" }));
    loadData();
  };

  const updateStartupStatus = async (id, status) => {
    await api.patch(`/api/investor-tracker/startup-statuses/${id}`, { status });
    loadData();
  };

  const handleAddFollowup = async (e) => {
    e.preventDefault();
    await api.post("/api/investor-tracker/followups", {
      ...followupForm,
      startup_id: Number(followupForm.startup_id),
      investor_id: Number(followupForm.investor_id),
      investor_rating: Number(followupForm.investor_rating),
      startup_rating: Number(followupForm.startup_rating),
    });
    setFollowupForm((f) => ({
      ...f,
      topic: "",
      filled_by_startup: "",
      filled_by_investor: "",
      filled_by_incubator: "",
      action_plan_summary: "",
      investor_feedback: "",
      startup_feedback: "",
      discussion_notes: "",
      next_action: "",
      follow_up_date: "",
    }));
    loadData();
  };

  const handleSaveFollowupEdit = async (e) => {
    e.preventDefault();
    if (!editingFollowup) return;
    await api.patch(`/api/investor-tracker/followups/${editingFollowup.id}`, {
      filled_by_startup: editingFollowup.filled_by_startup,
      filled_by_investor: editingFollowup.filled_by_investor,
      filled_by_incubator: editingFollowup.filled_by_incubator,
      action_plan_summary: editingFollowup.action_plan_summary,
      action_status: editingFollowup.action_status,
      investor_feedback: editingFollowup.investor_feedback,
      investor_rating: Number(editingFollowup.investor_rating),
      startup_feedback: editingFollowup.startup_feedback,
      startup_rating: Number(editingFollowup.startup_rating),
      discussion_notes: editingFollowup.discussion_notes,
      next_action: editingFollowup.next_action,
      follow_up_date: editingFollowup.follow_up_date,
    });
    setEditingFollowup(null);
    loadData();
  };

  const saveInvestorDirectory = async (investorId) => {
    setDirectoryMessage("");
    try {
      const response = await api.patch(`/api/investors/${investorId}`, investorDirectoryEdits[investorId]);
      setInvestors((rows) => rows.map((row) => row.id === investorId ? response.data : row));
      setDirectoryMessage("Investor profile saved.");
    } catch (error) {
      setDirectoryMessage(`Could not save investor profile: ${error.response?.data?.detail || error.message}`);
    }
  };

  const saveDeal = async (e) => {
    e.preventDefault();
    const payload = {
      ...dealForm,
      startup_id: Number(dealForm.startup_id),
      investor_id: Number(dealForm.investor_id),
      funding_requested: Number(dealForm.funding_requested || 0),
      funding_committed: Number(dealForm.funding_committed || 0),
    };
    if (editingDealId) await api.patch(`/api/investor-tracker/startup-statuses/${editingDealId}`, payload);
    else await api.post("/api/investor-tracker/startup-statuses", payload);
    setEditingDealId(null);
    setDealForm((form) => ({ ...form, discussion_brief: "", funding_requested: "", funding_committed: "", funding_date: "", outcome: "" }));
    loadData();
  };

  const editDeal = (deal) => {
    setEditingDealId(deal.id);
    setDealForm({
      program_name: deal.program_name,
      cohort_name: deal.cohort_name,
      startup_id: String(deal.startup_id),
      investor_id: String(deal.investor_id),
      discussion_brief: deal.discussion_brief || "",
      status: deal.status || "Interest",
      funding_requested: deal.funding_requested || "",
      funding_committed: deal.funding_committed || "",
      funding_date: deal.funding_date || "",
      outcome: deal.outcome || "",
    });
    setSubTab("pipeline");
  };

  return (
    <div>
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h3 style={{ margin: 0 }}>Investor Connect &amp; Tracker</h3>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Investor Connect Activities · Pitch Up Status · Follow-up Meetings &amp; Dual Feedback
            </span>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <select value={selectedProgram} onChange={(e) => setSelectedProgram(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.84rem" }}>
              <option value="">All Programs</option>
              {programs.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <select value={selectedCohort} onChange={(e) => setSelectedCohort(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.84rem" }}>
              <option value="">All Cohorts</option>
              {cohortNames.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="grid-4" style={{ marginTop: 14 }}>
        <div className="kpi-card"><div className="kpi-label">Active investors</div><div className="kpi-value">{activeInvestorCount}</div></div>
        <div className="kpi-card"><div className="kpi-label">Pending investor requests</div><div className="kpi-value">{pendingInvestorCount}</div></div>
        <div className="kpi-card"><div className="kpi-label">Deals in progress</div><div className="kpi-value">{inProgressDealCount}</div></div>
        <div className="kpi-card"><div className="kpi-label">Completed deals</div><div className="kpi-value">{completedDealCount}</div></div>
        <div className="kpi-card"><div className="kpi-label">Funding facilitated</div><div className="kpi-value">₹{fundingFacilitated.toLocaleString("en-IN")}</div></div>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${subTab === "connect" ? "active" : ""}`} type="button" onClick={() => setSubTab("connect")}>
          <BriefcaseBusiness size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
          Investor Connect &amp; Pitch Up
        </button>
        <button className={`tab-btn ${subTab === "followups" ? "active" : ""}`} type="button" onClick={() => setSubTab("followups")}>
          <BarChart3 size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
          Followup Meetings, Stats &amp; Feedback
        </button>
        <button className={`tab-btn ${subTab === "directory" ? "active" : ""}`} type="button" onClick={() => setSubTab("directory")}>Investor Directory</button>
        <button className={`tab-btn ${subTab === "opportunities" ? "active" : ""}`} type="button" onClick={() => setSubTab("opportunities")}>Investment Opportunities</button>
        <button className={`tab-btn ${subTab === "matching" ? "active" : ""}`} type="button" onClick={() => setSubTab("matching")}>Startup Matching</button>
        <button className={`tab-btn ${subTab === "pipeline" ? "active" : ""}`} type="button" onClick={() => setSubTab("pipeline")}>Deal Pipeline &amp; Funding</button>
      </div>

      {subTab === "directory" && <div className="card">
        <div className="card-header"><h3>Investor Directory</h3></div>
        {directoryMessage && <p role="status" style={{ color: directoryMessage.startsWith("Could not") ? "#b91c1c" : "#047857" }}>{directoryMessage}</p>}
        {investors.length === 0 ? <p>No investors are registered yet.</p> : <div className="grid-2">
          {investors.map((investor) => {
            const edit = investorDirectoryEdits[investor.id] || {};
            const setField = (key, value) => setInvestorDirectoryEdits({ ...investorDirectoryEdits, [investor.id]: { ...edit, [key]: value } });
            return <article className="kpi-card" key={investor.id}>
              <div className="card-header"><div><h3 style={{ margin: 0 }}>{investor.name}</h3><span className="kpi-label">{investor.firm} · {investor.email}</span></div><span className={`badge ${edit.status === "Active" ? "badge-green" : "badge-amber"}`}>{edit.status || "Active"}</span></div>
              <div className="form-grid">
                <div className="field"><label>Investor type</label><select value={edit.investor_type || "Angel Investor"} onChange={(e) => setField("investor_type", e.target.value)}>{["Angel Investor", "Venture Capital", "Private Equity", "Corporate Investor", "Government Funding Agency", "Bank / Financial Institution", "Family Office", "Impact Investor", "Individual Investor"].map((type) => <option key={type}>{type}</option>)}</select></div>
                <div className="field"><label>Location</label><input value={edit.location || ""} onChange={(e) => setField("location", e.target.value)} /></div>
                <div className="field"><label>Preferred sectors</label><input value={edit.thesis_sectors || ""} onChange={(e) => setField("thesis_sectors", e.target.value)} /></div>
                <div className="field"><label>Funding stages</label><input value={edit.stage_focus || ""} onChange={(e) => setField("stage_focus", e.target.value)} /></div>
                <div className="field"><label>Investment range</label><input value={edit.ticket_size || ""} onChange={(e) => setField("ticket_size", e.target.value)} placeholder="e.g. ₹10 lakh–₹50 lakh" /></div>
                <div className="field"><label>Profile links (one per line)</label><textarea value={edit.profile_links || ""} onChange={(e) => setField("profile_links", e.target.value)} /></div>
                <div className="field"><label>Status</label><select value={edit.status || "Active"} onChange={(e) => setField("status", e.target.value)}><option>Active</option><option>Inactive</option><option>Under Review</option></select></div>
                <button className="btn btn-primary btn-sm" type="button" onClick={() => saveInvestorDirectory(investor.id)}>Save investor profile</button>
              </div>
              {(edit.profile_links || "").split(/\n|,\s*/).filter(Boolean).map((link, index) => <div key={index}><a href={link.trim()} target="_blank" rel="noreferrer">Profile link {index + 1}</a></div>)}
            </article>;
          })}
        </div>}
      </div>}

      {subTab === "opportunities" && <div className="card">
        <div className="card-header"><h3>Investment Opportunities</h3><span className="kpi-label">Add and edit opportunities under “Investor Connect &amp; Pitch Up”.</span></div>
        {activities.length === 0 ? <p>No opportunities have been entered yet.</p> : <div className="table-wrap"><table><thead><tr><th>Opportunity</th><th>Apply by</th><th>Investment range</th><th>Stage</th><th>Theme</th><th>Investor / EOI links</th></tr></thead><tbody>
          {activities.map((activity) => <tr key={activity.id}><td><strong>{activity.title}</strong><div className="kpi-label">{activity.program_name} · {activity.cohort_name}</div></td><td>{activity.application_deadline || "—"}</td><td>{activity.investment_range || "—"}</td><td>{activity.investment_stage || "—"}</td><td>{activity.investor_theme || "—"}</td><td>{(activity.investor_links || "").split(/\n|,\s*/).filter(Boolean).map((link, index) => <div key={index}><a href={link.trim()} target="_blank" rel="noreferrer">Investor link {index + 1}</a></div>)}{activity.eoi_application_link && <a href={activity.eoi_application_link} target="_blank" rel="noreferrer">EOI application</a>}</td></tr>)}
        </tbody></table></div>}
      </div>}

      {subTab === "matching" && <div className="card">
        <div className="card-header"><h3>Investor–Startup Matching</h3></div>
        <div className="field" style={{ maxWidth: 400, marginBottom: 14 }}><label>Investor</label><select value={selectedMatchInvestorId} onChange={(e) => setSelectedMatchInvestorId(e.target.value)}>{investors.map((investor) => <option key={investor.id} value={investor.id}>{investor.name} — {investor.thesis_sectors}</option>)}</select></div>
        <p className="kpi-label">Matches use sector, startup stage, and location overlap as a screening aid. Review each startup’s details before proceeding.</p>
        {selectedInvestorMatches.length === 0 ? <p>No startup match records available.</p> : <div className="grid-2">{selectedInvestorMatches.map((match) => <article className="kpi-card" key={`${match.investor_id}-${match.startup_id}`}><div className="card-header"><div><strong>{match.startup_name}</strong><div className="kpi-label">{match.startup_sector} · {match.startup_stage}</div></div><span className="badge badge-blue">{match.score}% profile fit</span></div><p>{match.reason}</p><button className="btn btn-outline btn-sm" type="button" onClick={() => { setDealForm((form) => ({ ...form, investor_id: String(match.investor_id), startup_id: String(match.startup_id) })); setSubTab("pipeline"); }}>Track this deal</button></article>)}</div>}
      </div>}

      {subTab === "pipeline" && <div>
        <div className="card">
          <div className="card-header"><h3>{editingDealId ? "Update Deal & Funding Outcome" : "Track Investor Deal"}</h3></div>
          <form onSubmit={saveDeal} className="form-grid">
            <div className="field"><label>Startup</label><select required value={dealForm.startup_id} onChange={(e) => setDealForm({ ...dealForm, startup_id: e.target.value })}>{startups.map((startup) => <option key={startup.id} value={startup.id}>{startup.name}</option>)}</select></div>
            <div className="field"><label>Investor</label><select required value={dealForm.investor_id} onChange={(e) => setDealForm({ ...dealForm, investor_id: e.target.value })}>{investors.map((investor) => <option key={investor.id} value={investor.id}>{investor.name}</option>)}</select></div>
            <div className="field"><label>Deal stage</label><select value={dealForm.status} onChange={(e) => setDealForm({ ...dealForm, status: e.target.value })}>{["Interest", "Meeting", "Due Diligence", "Term Sheet", "Funded", "Passed"].map((stage) => <option key={stage}>{stage}</option>)}</select></div>
            <div className="field"><label>Funding requested (₹)</label><input type="number" min="0" value={dealForm.funding_requested} onChange={(e) => setDealForm({ ...dealForm, funding_requested: e.target.value })} /></div>
            <div className="field"><label>Funding committed (₹)</label><input type="number" min="0" value={dealForm.funding_committed} onChange={(e) => setDealForm({ ...dealForm, funding_committed: e.target.value })} /></div>
            <div className="field"><label>Funding date</label><input type="date" value={dealForm.funding_date} onChange={(e) => setDealForm({ ...dealForm, funding_date: e.target.value })} /></div>
            <div className="field"><label>Outcome</label><input value={dealForm.outcome} onChange={(e) => setDealForm({ ...dealForm, outcome: e.target.value })} placeholder="e.g. Seed round closed" /></div>
            <div className="field"><label>Discussion / deal notes</label><textarea value={dealForm.discussion_brief} onChange={(e) => setDealForm({ ...dealForm, discussion_brief: e.target.value })} /></div>
            <div style={{ display: "flex", gap: 8, alignItems: "end" }}><button className="btn btn-primary" type="submit"><Plus size={14} /> {editingDealId ? "Save deal" : "Add deal"}</button>{editingDealId && <button className="btn btn-outline" type="button" onClick={() => { setEditingDealId(null); setDealForm((form) => ({ ...form, discussion_brief: "", funding_requested: "", funding_committed: "", funding_date: "", outcome: "" })); }}>Cancel</button>}</div>
          </form>
        </div>
        <div className="card"><div className="card-header"><h3>Deal Pipeline</h3></div><div className="table-wrap"><table><thead><tr><th>Startup</th><th>Investor</th><th>Stage</th><th>Requested</th><th>Committed</th><th>Funding date</th><th>Outcome</th><th>Notes</th><th></th></tr></thead><tbody>
          {startupStatuses.length === 0 ? <tr><td colSpan={9}>No deals tracked yet.</td></tr> : startupStatuses.map((deal) => <tr key={deal.id}><td>{deal.startup_name}</td><td>{deal.investor_name}</td><td><span className={`badge ${deal.status === "Funded" ? "badge-green" : deal.status === "Passed" ? "badge-amber" : "badge-blue"}`}>{deal.status}</span></td><td>₹{Number(deal.funding_requested || 0).toLocaleString("en-IN")}</td><td>₹{Number(deal.funding_committed || 0).toLocaleString("en-IN")}</td><td>{deal.funding_date || "—"}</td><td>{deal.outcome || "—"}</td><td>{deal.discussion_brief || "—"}</td><td><button className="btn btn-outline btn-sm" type="button" onClick={() => editDeal(deal)}>Edit</button></td></tr>)}
        </tbody></table></div></div>
      </div>}

      {subTab === "connect" && (
        <div>
          <div className="card">
            <div className="card-header">
              <h3>Investor Connect Activities (Program &amp; Cohort)</h3>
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
                <label>Activity / Pitch Session Title</label>
                <input required value={activityForm.title} onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })} placeholder="e.g., Seed Angel Pitch-Up" />
              </div>
              <div className="field">
                <label>Date</label>
                <input type="date" required value={activityForm.date} onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })} />
              </div>
              <div className="field">
                <label>Schedule</label>
                <input required value={activityForm.schedule_time} onChange={(e) => setActivityForm({ ...activityForm, schedule_time: e.target.value })} />
              </div>
              <div className="field">
                <label>Links</label>
                <input value={activityForm.meeting_link} onChange={(e) => setActivityForm({ ...activityForm, meeting_link: e.target.value })} />
              </div>
              <div className="field">
                <label>Last date to apply</label>
                <input type="date" value={activityForm.application_deadline} onChange={(e) => setActivityForm({ ...activityForm, application_deadline: e.target.value })} />
              </div>
              <div className="field">
                <label>Investment range</label>
                <input value={activityForm.investment_range} onChange={(e) => setActivityForm({ ...activityForm, investment_range: e.target.value })} placeholder="e.g. ₹10 lakh–₹50 lakh" />
              </div>
              <div className="field">
                <label>Investment stage</label>
                <select value={activityForm.investment_stage} onChange={(e) => setActivityForm({ ...activityForm, investment_stage: e.target.value })}>
                  <option value="">Select stage</option>
                  <option>Pre-seed</option><option>Seed</option><option>Angel</option><option>Series A</option><option>Other</option>
                </select>
              </div>
              <div className="field">
                <label>Investor theme / area</label>
                <input value={activityForm.investor_theme} onChange={(e) => setActivityForm({ ...activityForm, investor_theme: e.target.value })} placeholder="e.g. AI, healthcare, clean energy" />
              </div>
              <div className="field">
                <label>Investor links</label>
                <textarea value={activityForm.investor_links} onChange={(e) => setActivityForm({ ...activityForm, investor_links: e.target.value })} placeholder="Add profile, website, or LinkedIn URLs (one per line)" />
              </div>
              <div className="field">
                <label>EOI application link</label>
                <input type="url" value={activityForm.eoi_application_link} onChange={(e) => setActivityForm({ ...activityForm, eoi_application_link: e.target.value })} placeholder="https://..." />
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Details — Brief</label>
                <textarea value={activityForm.brief} onChange={(e) => setActivityForm({ ...activityForm, brief: e.target.value })} placeholder="Pitch format, participating angel networks/VCs..." />
              </div>
              <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", fontWeight: 600 }}>
                  <input type="checkbox" checked={activityForm.pitchup_organized} onChange={(e) => setActivityForm({ ...activityForm, pitchup_organized: e.target.checked })} />
                  Pitch Up Organized
                </label>
                <button className="btn btn-primary" type="submit"><Plus size={15} /> Add Investor Activity</button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-header"><h3>Scheduled Pitch-Ups &amp; Activities</h3></div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Program &amp; Cohort</th>
                    <th>Details — Brief</th>
                    <th>Date &amp; Schedule</th>
                    <th>Apply by</th>
                    <th>Investment</th>
                    <th>Stage &amp; Theme</th>
                    <th>Links</th>
                    <th>Pitch Up Organized</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map((act) => (
                    <tr key={act.id}>
                      <td><strong>{act.program_name}</strong><div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{act.cohort_name}</div></td>
                      <td><strong>{act.title}</strong><div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{act.brief}</div></td>
                      <td>{act.date}<div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{act.schedule_time}</div></td>
                      <td>{act.application_deadline || "—"}</td>
                      <td>{act.investment_range || "—"}</td>
                      <td>{act.investment_stage || "—"}<div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{act.investor_theme}</div></td>
                      <td>
                        {act.investor_links?.split(/\n|,\s*/).filter(Boolean).map((link, index) => <div key={index}><a href={link.trim()} target="_blank" rel="noreferrer">Investor link {index + 1}</a></div>)}
                        {act.eoi_application_link && <div><a href={act.eoi_application_link} target="_blank" rel="noreferrer">Apply / EOI</a></div>}
                        {!act.investor_links && !act.eoi_application_link && !act.meeting_link && "—"}
                        {act.meeting_link && <div><a href={act.meeting_link} target="_blank" rel="noreferrer">Pitch meeting</a></div>}
                      </td>
                      <td>
                        <button type="button" onClick={() => togglePitchup(act)} className={`btn btn-sm ${act.pitchup_organized ? "btn-accent" : "btn-outline"}`}>
                          <CheckCircle2 size={14} /> {act.pitchup_organized ? "Pitch Up Organized" : "Mark Organized"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><h3>Update or Status — Startup Wise</h3></div>
            <form onSubmit={handleAddStartupStatus} className="form-grid" style={{ marginBottom: 16 }}>
              <div className="field">
                <label>Startup</label>
                <select value={statusForm.startup_id} onChange={(e) => setStatusForm({ ...statusForm, startup_id: e.target.value })}>
                  {startups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Investor</label>
                <select value={statusForm.investor_id} onChange={(e) => setStatusForm({ ...statusForm, investor_id: e.target.value })}>
                  {investors.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.firm})</option>)}
                </select>
              </div>
              <div className="field">
                <label>Status</label>
                <select value={statusForm.status} onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Pitch Scheduled">Pitch Scheduled</option>
                  <option value="Pitch Done">Pitch Done</option>
                  <option value="Due Diligence">Due Diligence</option>
                  <option value="Term Sheet">Term Sheet</option>
                  <option value="Passed">Passed</option>
                </select>
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Discussion — Brief</label>
                <input required value={statusForm.discussion_brief} onChange={(e) => setStatusForm({ ...statusForm, discussion_brief: e.target.value })} placeholder="Valuation expectations, investor interest, diligence points..." />
              </div>
              <div>
                <button className="btn btn-primary btn-sm" type="submit"><Plus size={14} /> Add Startup-Investor Update</button>
              </div>
            </form>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Startup</th>
                    <th>Investor</th>
                    <th>Program &amp; Cohort</th>
                    <th>Discussion — Brief</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {startupStatuses.map((st) => (
                    <tr key={st.id}>
                      <td><strong>{st.startup_name}</strong></td>
                      <td>{st.investor_name}</td>
                      <td>{st.program_name} · {st.cohort_name}</td>
                      <td>{st.discussion_brief}</td>
                      <td>
                        <select value={st.status} onChange={(e) => updateStartupStatus(st.id, e.target.value)} style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: "0.8rem" }}>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Interest">Interest</option>
                          <option value="Meeting">Meeting</option>
                          <option value="Pitch Scheduled">Pitch Scheduled</option>
                          <option value="Pitch Done">Pitch Done</option>
                          <option value="Due Diligence">Due Diligence</option>
                          <option value="Term Sheet">Term Sheet</option>
                          <option value="Funded">Funded</option>
                          <option value="Passed">Passed</option>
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

      {subTab === "followups" && (
        <div>
          <div className="tabs">
            <button className={`tab-btn ${followupView === "meetups" ? "active" : ""}`} type="button" onClick={() => setFollowupView("meetups")}>
              Startup &amp; Investor Meetup Update + Action Plans
            </button>
            <button className={`tab-btn ${followupView === "stats" ? "active" : ""}`} type="button" onClick={() => setFollowupView("stats")}>
              Statistics of Investor Connect
            </button>
            <button className={`tab-btn ${followupView === "feedback" ? "active" : ""}`} type="button" onClick={() => setFollowupView("feedback")}>
              Feedback from Investors &amp; Startup
            </button>
          </div>

          {followupView === "meetups" && (
            <>
              <div className="card">
                <div className="card-header"><h3>Startup &amp; Investor — Log Follow-Up Meetup</h3></div>
                <form onSubmit={handleAddFollowup} className="form-grid">
                  <div className="field">
                    <label>Startup</label>
                    <select value={followupForm.startup_id} onChange={(e) => setFollowupForm({ ...followupForm, startup_id: e.target.value })}>
                      {startups.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Investor</label>
                    <select value={followupForm.investor_id} onChange={(e) => setFollowupForm({ ...followupForm, investor_id: e.target.value })}>
                      {investors.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.firm})</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Meetup Date</label>
                    <input type="date" required value={followupForm.meetup_date} onChange={(e) => setFollowupForm({ ...followupForm, meetup_date: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Topic</label>
                    <input required value={followupForm.topic} onChange={(e) => setFollowupForm({ ...followupForm, topic: e.target.value })} placeholder="e.g., Data Room & Term Sheet Review" />
                  </div>
                  <div className="field"><label>Follow-up date</label><input type="date" value={followupForm.follow_up_date} onChange={(e) => setFollowupForm({ ...followupForm, follow_up_date: e.target.value })} /></div>
                  <div className="field"><label>Next action</label><input value={followupForm.next_action} onChange={(e) => setFollowupForm({ ...followupForm, next_action: e.target.value })} placeholder="e.g., Startup sends updated pitch deck" /></div>
                  <div className="field" style={{ gridColumn: "1 / -1" }}><label>Discussion notes</label><textarea value={followupForm.discussion_notes} onChange={(e) => setFollowupForm({ ...followupForm, discussion_notes: e.target.value })} /></div>
                  <div className="field">
                    <label>Filled By Startup</label>
                    <textarea value={followupForm.filled_by_startup} onChange={(e) => setFollowupForm({ ...followupForm, filled_by_startup: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Filled By Investors</label>
                    <textarea value={followupForm.filled_by_investor} onChange={(e) => setFollowupForm({ ...followupForm, filled_by_investor: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Filled By Incubator</label>
                    <textarea value={followupForm.filled_by_incubator} onChange={(e) => setFollowupForm({ ...followupForm, filled_by_incubator: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Action Plans — Summary</label>
                    <textarea value={followupForm.action_plan_summary} onChange={(e) => setFollowupForm({ ...followupForm, action_plan_summary: e.target.value })} />
                  </div>
                  <div>
                    <button className="btn btn-primary" type="submit"><Plus size={15} /> Log Followup Meetup</button>
                  </div>
                </form>
              </div>

              <div className="card">
                <div className="card-header"><h3>Follow-Up Meetup Records</h3></div>
                <div style={{ display: "grid", gap: 14 }}>
                  {followups.map((f) => (
                    <div key={f.id} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 14, background: "var(--surface-muted)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                        <div>
                          <strong>{f.startup_name}</strong> ↔ <strong>{f.investor_name}</strong> · <span style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>{f.meetup_date}</span>
                          <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--accent)" }}>{f.topic}</div>
                          <div className="kpi-label">Follow-up: {f.follow_up_date || "Not set"} · Next action: {f.next_action || "Not set"}</div>
                        </div>
                        <button className="btn btn-outline btn-sm" type="button" onClick={() => setEditingFollowup({ ...f })}>
                          <Edit3 size={13} /> Update / Add Feedback
                        </button>
                      </div>
                      <div className="grid-4">
                        <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.8rem" }}>
                          <strong>Filled By Startup</strong>
                          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{f.filled_by_startup || "Pending"}</p>
                        </div>
                        <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.8rem" }}>
                          <strong>Filled By Investors</strong>
                          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{f.filled_by_investor || "Pending"}</p>
                        </div>
                        <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.8rem" }}>
                          <strong>Filled By Incubator</strong>
                          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{f.filled_by_incubator || "Pending"}</p>
                        </div>
                        <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.8rem" }}>
                          <strong>Action Plans — Summary</strong>
                          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{f.action_plan_summary || "Pending"}</p>
                        </div>
                        <div style={{ background: "#fff", padding: 10, borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.8rem" }}>
                          <strong>Discussion Notes</strong>
                          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>{f.discussion_notes || "No notes added"}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {followupView === "stats" && stats && (
            <div>
              <div className="grid-4" style={{ marginBottom: 16 }}>
                <div className="kpi-card">
                  <div className="kpi-label">Pitch-Ups Organized / Planned</div>
                  <div className="kpi-value">{stats.organized_pitchups} / {stats.total_pitchups}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Follow-up Meetups</div>
                  <div className="kpi-value">{stats.total_followups}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Due Diligence / Term Sheet</div>
                  <div className="kpi-value">{stats.due_diligence_count}</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-label">Avg Investor / Startup Rating</div>
                  <div className="kpi-value">{stats.avg_investor_rating} / {stats.avg_startup_rating}</div>
                </div>
              </div>
              <div className="card">
                <div className="card-header"><h3>Investor Funnel Stage Breakdown</h3></div>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Pipeline Stage</th><th>Startup Count</th></tr></thead>
                    <tbody>
                      {(stats.stage_breakdown || []).map((row) => (
                        <tr key={row.stage}><td><strong>{row.stage}</strong></td><td>{row.count}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {followupView === "feedback" && (
            <div className="grid-2">
              <div className="card">
                <div className="card-header"><h3>Feedback from Investors</h3></div>
                {followups.map((f) => (
                  <div key={f.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <strong>{f.investor_name} → {f.startup_name}</strong>
                      <span className="badge badge-green">{f.investor_rating}/5</span>
                    </div>
                    <p style={{ margin: "4px 0 0", fontSize: "0.84rem", color: "var(--text-muted)" }}>
                      {f.investor_feedback || "No investor feedback recorded yet."}
                    </p>
                  </div>
                ))}
              </div>
              <div className="card">
                <div className="card-header"><h3>Feedback from Startup</h3></div>
                {followups.map((f) => (
                  <div key={f.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <strong>{f.startup_name} → {f.investor_name}</strong>
                      <span className="badge badge-blue">{f.startup_rating}/5</span>
                    </div>
                    <p style={{ margin: "4px 0 0", fontSize: "0.84rem", color: "var(--text-muted)" }}>
                      {f.startup_feedback || "No startup feedback recorded yet."}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {editingFollowup && (
        <div className="modal-backdrop" onClick={() => setEditingFollowup(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Update Follow-Up &amp; Dual Feedback</h3>
            <form onSubmit={handleSaveFollowupEdit} style={{ display: "grid", gap: 10 }}>
              <div className="field">
                <label>Filled By Incubator</label>
                <textarea value={editingFollowup.filled_by_incubator} onChange={(e) => setEditingFollowup({ ...editingFollowup, filled_by_incubator: e.target.value })} />
              </div>
              <div className="field">
                <label>Action Plans — Summary</label>
                <textarea value={editingFollowup.action_plan_summary} onChange={(e) => setEditingFollowup({ ...editingFollowup, action_plan_summary: e.target.value })} />
              </div>
              <div className="form-grid">
                <div className="field"><label>Follow-up date</label><input type="date" value={editingFollowup.follow_up_date || ""} onChange={(e) => setEditingFollowup({ ...editingFollowup, follow_up_date: e.target.value })} /></div>
                <div className="field"><label>Next action</label><input value={editingFollowup.next_action || ""} onChange={(e) => setEditingFollowup({ ...editingFollowup, next_action: e.target.value })} /></div>
              </div>
              <div className="field"><label>Discussion notes</label><textarea value={editingFollowup.discussion_notes || ""} onChange={(e) => setEditingFollowup({ ...editingFollowup, discussion_notes: e.target.value })} /></div>
              <div className="field">
                <label>Feedback from Investors</label>
                <textarea value={editingFollowup.investor_feedback} onChange={(e) => setEditingFollowup({ ...editingFollowup, investor_feedback: e.target.value })} />
              </div>
              <div className="field">
                <label>Feedback from Startup</label>
                <textarea value={editingFollowup.startup_feedback} onChange={(e) => setEditingFollowup({ ...editingFollowup, startup_feedback: e.target.value })} />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button className="btn btn-outline" type="button" onClick={() => setEditingFollowup(null)}>Cancel</button>
                <button className="btn btn-primary" type="submit">Save Updates</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default InvestorConnectTracker;
