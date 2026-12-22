import React, { useEffect, useState } from "react";
import { Building2, Plus, Trash2, Rocket, UserCheck } from "lucide-react";
import api from "../services/api";

function MarketConnectPage({ onNavigate }) {
  const [bodies, setBodies] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "",
    body_type: "Industry Body",
    sector_focus: "",
    location: "Bengaluru",
    contact_person: "",
    contact_email: "",
    partnership_program: "",
    pilot_opportunities: "",
    connect_status: "Active Partner",
  });

  const loadBodies = () => {
    api.get("/api/portals/industrial-bodies").then((res) => setBodies(res.data || [])).catch(() => {});
  };

  useEffect(() => {
    loadBodies();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post("/api/portals/industrial-bodies", form);
    setForm({
      name: "",
      body_type: "Industry Body",
      sector_focus: "",
      location: "Bengaluru",
      contact_person: "",
      contact_email: "",
      partnership_program: "",
      pilot_opportunities: "",
      connect_status: "Active Partner",
    });
    loadBodies();
  };

  const handleDelete = async (id) => {
    await api.delete(`/api/portals/industrial-bodies/${id}`);
    loadBodies();
  };

  const filtered = bodies.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.sector_focus.toLowerCase().includes(search.toLowerCase()) ||
      b.body_type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div>
            <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Building2 size={19} color="#1d4ed8" /> Market Connect — Industrial Bodies &amp; Associations
            </h3>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Enterprise pilots, MNC procurement showcases, and industry association partnerships
            </span>
          </div>
          {onNavigate && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn btn-outline btn-sm" type="button" onClick={() => onNavigate("startup_portal")}>
                <Rocket size={14} /> Open Startup Dashboard
              </button>
              <button className="btn btn-outline btn-sm" type="button" onClick={() => onNavigate("mentor_portal")}>
                <UserCheck size={14} /> Open Mentor Dashboard Board
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleAdd} className="form-grid">
          <div className="field">
            <label>Industrial Body / Association Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., FICCI State Innovation Council" />
          </div>
          <div className="field">
            <label>Body Type</label>
            <select value={form.body_type} onChange={(e) => setForm({ ...form, body_type: e.target.value })}>
              <option value="Industry Body">Industry Body</option>
              <option value="Tech Association">Tech Association</option>
              <option value="Sector Association">Sector Association</option>
              <option value="MNC Enterprise Partner">MNC Enterprise Partner</option>
            </select>
          </div>
          <div className="field">
            <label>Sector Focus</label>
            <input required value={form.sector_focus} onChange={(e) => setForm({ ...form, sector_focus: e.target.value })} placeholder="e.g., AgriTech, Robotics, SaaS" />
          </div>
          <div className="field">
            <label>Location</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="field">
            <label>Contact Person</label>
            <input value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} />
          </div>
          <div className="field">
            <label>Contact Email</label>
            <input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} />
          </div>
          <div className="field">
            <label>Partnership Program</label>
            <input value={form.partnership_program} onChange={(e) => setForm({ ...form, partnership_program: e.target.value })} placeholder="e.g., Enterprise Pilot Track" />
          </div>
          <div className="field">
            <label>Connect Status</label>
            <select value={form.connect_status} onChange={(e) => setForm({ ...form, connect_status: e.target.value })}>
              <option value="Active Partner">Active Partner</option>
              <option value="MoU Signed">MoU Signed</option>
              <option value="Pilot In Progress">Pilot In Progress</option>
            </select>
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Pilot Opportunities</label>
            <textarea value={form.pilot_opportunities} onChange={(e) => setForm({ ...form, pilot_opportunities: e.target.value })} placeholder="Describe paid pilot grants, market access, or procurement opportunities..." />
          </div>
          <div>
            <button className="btn btn-primary" type="submit"><Plus size={15} /> Add Industrial Body</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Registered Industrial Bodies &amp; Associations ({filtered.length})</h3>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search associations or sectors..."
            style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.84rem", minWidth: 240 }}
          />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Organization &amp; Type</th>
                <th>Sector Focus</th>
                <th>Partnership Program &amp; Pilots</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id}>
                  <td>
                    <strong>{b.name}</strong>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{b.body_type} · {b.location}</div>
                  </td>
                  <td>{b.sector_focus}</td>
                  <td>
                    <strong>{b.partnership_program || "General Market Access"}</strong>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{b.pilot_opportunities}</div>
                  </td>
                  <td>
                    {b.contact_person || "—"}
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{b.contact_email}</div>
                  </td>
                  <td><span className="badge badge-green">{b.connect_status}</span></td>
                  <td>
                    <button className="btn btn-danger btn-sm" type="button" onClick={() => handleDelete(b.id)}>
                      <Trash2 size={13} />
                    </button>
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

export default MarketConnectPage;
