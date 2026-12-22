import React, { useState } from "react";
import { Sparkles, Send, X } from "lucide-react";
import api from "../services/api";

function AIAssistantDrawer({ open, onClose, user }) {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I am the SmartStartupDPI AI Copilot. Ask me to recommend mentors for unallocated startups, summarize investor pipelines, or inspect mentorship progress.",
      suggestions: [
        "Recommend mentors for unallocated startups",
        "Summarize Investor Connect pipeline",
        "Show Regular Mentorship statistics",
      ],
    },
  ]);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const sendQuery = async (textToSend) => {
    const query = (textToSend ?? prompt).trim();
    if (!query) return;
    setMessages((prev) => [...prev, { sender: "user", text: query }]);
    setPrompt("");
    setLoading(true);
    try {
      const res = await api.post("/api/ai/assistant", {
        prompt: query,
        role: user?.role || "incubator_admin",
        startup_id: user?.linked_startup_id || null,
        mentor_id: user?.linked_mentor_id || null,
      });
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: res.data.reply, suggestions: res.data.suggestions || [] },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "Unable to reach AI Copilot endpoint right now." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Sparkles size={20} color="#1d4ed8" />
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>SmartStartupDPI AI Copilot</div>
              <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>Grounded in live SQLite ecosystem data</div>
            </div>
          </div>
          <button className="btn btn-outline btn-sm" onClick={onClose} type="button">
            <X size={16} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "14px 2px", display: "flex", flexDirection: "column", gap: 12 }}>
          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                maxWidth: "90%",
                background: msg.sender === "user" ? "var(--primary)" : "var(--surface-muted)",
                color: msg.sender === "user" ? "#fff" : "var(--text)",
                padding: "10px 13px",
                borderRadius: 12,
                border: msg.sender === "user" ? "none" : "1px solid var(--border)",
                fontSize: "0.84rem",
                whiteSpace: "pre-line",
              }}
            >
              {msg.text}
              {msg.suggestions && msg.suggestions.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                  {msg.suggestions.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ fontSize: "0.72rem" }}
                      onClick={() => sendQuery(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Analyzing ecosystem data...</div>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuery();
          }}
          style={{ display: "flex", gap: 8, paddingTop: 10, borderTop: "1px solid var(--border)" }}
        >
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about mentors, unallocated startups, investors..."
            style={{ flex: 1, padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: "0.85rem" }}
          />
          <button className="btn btn-primary" type="submit" disabled={loading}>
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default AIAssistantDrawer;
