import React, { useEffect, useState } from "react";
import { Handshake, BriefcaseBusiness, Store, Rocket, UserCheck, Sparkles, ArrowRight } from "lucide-react";
import api from "../services/api";

function MissionOverview({ onNavigate }) {
  const [overview, setOverview] = useState(null);
  const [startups, setStartups] = useState([]);

  useEffect(() => {
    api.get("/api/overview").then((r) => setOverview(r.data)).catch(() => {});
    api.get("/api/startups").then((r) => setStartups(r.data || [])).catch(() => {});
  }, []);

  return (
    <div>
      <div className="card" style={{ background: "linear-gradient(135deg, #0f172a, #1e3a8a)", color: "#fff", border: "none" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <span className="badge" style={{ background: "rgba(255,255,255,0.16)", color: "#e0f2fe", marginBottom: 8 }}>
              <Sparkles size={13} /> State Startup Digital Public Infrastructure (DPI)
            </span>
            <h2 style={{ margin: "4px 0 6px", fontSize: "1.4rem" }}>Smart Startup Mission — Ecosystem Command Center</h2>
            <p style={{ margin: 0, color: "#cbd5e1", fontSize: "0.88rem", maxWidth: 740 }}>
              Centralized tracking across Mentor Connect &amp; Tracker, Investor Connect &amp; Tracker, Market Connect (Industrial Bodies), Startup Portal, and Mentor Dashboard Board.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-accent" type="button" onClick={() => onNavigate("mentor_tracker")}>
              Open Mentor Tracker <ArrowRight size={15} />
            </button>
            <button className="btn btn-outline" style={{ color: "#fff", borderColor: "rgba(255,255,255,0.3)", background: "transparent" }} type="button" onClick={() => onNavigate("investor_tracker")}>
              Investor Tracker <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <div className="kpi-card">
          <div className="kpi-label">Incubated Startups</div>
          <div className="kpi-value">{overview?.total_startups ?? "—"}</div>
          <div className="kpi-sub">Avg AI Readiness: {overview?.avg_readiness ?? 0}/100</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Mentor Allocation Coverage</div>
          <div className="kpi-value">{overview ? `${overview.allocated_startups}/${overview.total_startups}` : "—"}</div>
          <div className="kpi-sub">{overview?.unallocated_startups ?? 0} awaiting allocation</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Investor Engagements</div>
          <div className="kpi-value">{overview?.investor_engagements ?? "—"}</div>
          <div className="kpi-sub">{overview?.total_investors ?? 0} active Angel/VC funds</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Industrial Partners &amp; EOIs</div>
          <div className="kpi-value">{overview?.industrial_partners ?? "—"}</div>
          <div className="kpi-sub">{overview?.open_eois ?? 0} open startup mentor EOIs</div>
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <div className="card-header">
            <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}><Handshake size={18} color="#1d4ed8" /> Mentor Connect &amp; Tracker</h3>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 0 }}>
            Plan program/cohort mentor activities, track startup-wise statuses, manage Mentor 1/2 allocations, and monitor regular mentorship action plans &amp; statistics.
          </p>
          <button className="btn btn-primary btn-sm" type="button" onClick={() => onNavigate("mentor_tracker")}>
            Launch Module
          </button>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}><BriefcaseBusiness size={18} color="#0f766e" /> Investor Connect &amp; Tracker</h3>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 0 }}>
            Organize cohort pitch-ups, track startup-investor diligence status, log follow-up meetups by Startup, Investor, and Incubator, plus dual feedback analytics.
          </p>
          <button className="btn btn-accent btn-sm" type="button" onClick={() => onNavigate("investor_tracker")}>
            Launch Module
          </button>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}><Store size={18} color="#b45309" /> Market, Startup &amp; Mentor Portals</h3>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 0 }}>
            Connect startups with Industrial Bodies &amp; Associations, or switch directly to Startup Login (EOIs &amp; Mentor 1/2) and Mentor Login (Dashboard Board).
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn-outline btn-sm" type="button" onClick={() => onNavigate("market_connect")}>Market Connect</button>
            <button className="btn btn-outline btn-sm" type="button" onClick={() => onNavigate("startup_portal")}><Rocket size={13} /> Startup View</button>
            <button className="btn btn-outline btn-sm" type="button" onClick={() => onNavigate("mentor_portal")}><UserCheck size={13} /> Mentor View</button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Cohort Startup Readiness Roster</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Startup</th>
                <th>Founder</th>
                <th>Program &amp; Cohort</th>
                <th>Sector &amp; Stage</th>
                <th>Incubator</th>
                <th>AI Readiness</th>
              </tr>
            </thead>
            <tbody>
              {startups.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong><div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{s.district}</div></td>
                  <td>{s.founder_name}</td>
                  <td>{s.program_name}<div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{s.cohort_name}</div></td>
                  <td>{s.sector} · <span className="badge badge-slate">{s.stage}</span></td>
                  <td>{s.incubator_name}</td>
                  <td>
                    <span className={`badge ${s.readiness_score >= 80 ? "badge-green" : "badge-amber"}`}>
                      {s.readiness_score}/100
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default MissionOverview;
