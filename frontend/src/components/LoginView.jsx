import React, { useState } from "react";
import { Eye, EyeOff, LogIn, Rocket, UserPlus } from "lucide-react";
import api from "../services/api";

const demoAccounts = [
  { label: "Incubator", role: "incubator_admin", email: "admin@smartdpi.gov.in", password: "admin123" },
  { label: "Startup", role: "startup", email: "startup@smartdpi.gov.in", password: "startup123" },
  { label: "Mentor", role: "mentor", email: "mentor@smartdpi.gov.in", password: "mentor123" },
];

function LoginView({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("incubator_admin");
  const [signupRole, setSignupRole] = useState("startup");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [form, setForm] = useState({
    founder_name: "",
    startup_name: "",
    email: "admin@smartdpi.gov.in",
    password: "admin123",
    confirm_password: "",
    sector: "",
    stage: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setError("");
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    if (nextMode === "register") {
      setSignupRole("startup");
      setForm({ founder_name: "", startup_name: "", email: "", password: "", confirm_password: "", sector: "", stage: "", expertise: "", organization: "" });
    } else {
      chooseDemoAccount(role);
    }
  };

  const chooseDemoAccount = (nextRole) => {
    const account = demoAccounts.find((item) => item.role === nextRole);
    if (!account) return;
    setRole(nextRole);
    setForm((current) => ({ ...current, email: account.email, password: account.password }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (mode === "register" && form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const payload = mode === "register"
        ? {
            role: signupRole,
            founder_name: form.founder_name,
            startup_name: form.startup_name,
            email: form.email,
            password: form.password,
            sector: form.sector,
            stage: form.stage,
            expertise: form.expertise,
            organization: form.organization,
          }
        : { email: form.email, password: form.password, role };
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const response = await api.post(endpoint, payload);
      onLogin(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to connect to SmartStartupDPI backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-form-pane">
          <div style={{ display: "flex", gap: 8, marginBottom: 22 }}>
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`btn ${mode === "login" ? "btn-primary" : "btn-outline"}`}
              style={{ flex: 1, justifyContent: "center" }}
            >
              <LogIn size={16} /> Sign in
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`btn ${mode === "register" ? "btn-primary" : "btn-outline"}`}
              style={{ flex: 1, justifyContent: "center" }}
            >
              <UserPlus size={16} /> Create account
            </button>
          </div>

          <h2 style={{ margin: "0 0 6px", fontSize: "1.3rem" }}>
            {mode === "register"
              ? `Create your ${signupRole === "incubator_admin" ? "incubator" : signupRole} account`
              : "Sign in to your portal"}
          </h2>
          <p style={{ margin: "0 0 18px", color: "var(--text-muted)", fontSize: "0.85rem" }}>
            {mode === "register"
              ? signupRole === "startup"
                ? "Register your startup profile to get started."
                : signupRole === "mentor"
                  ? "Create your mentor profile to connect with startups."
                  : "Create an incubator account."
              : "Enter the email and password for your account."}
          </p>

          {mode === "login" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
              {demoAccounts.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => chooseDemoAccount(account.role)}
                  className={`btn ${role === account.role ? "btn-primary" : "btn-outline"}`}
                  style={{ justifyContent: "center", padding: "9px 5px", fontSize: "0.78rem" }}
                >
                  {account.label}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
            {mode === "register" && <>
              <div className="field">
                <label htmlFor="signup-role">Which role are you creating?</label>
                <select id="signup-role" value={signupRole} onChange={(event) => { setSignupRole(event.target.value); setError(""); }}>
                  <option value="incubator_admin">Incubator</option>
                  <option value="startup">Startup</option>
                  <option value="mentor">Mentor</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="founder-name">{signupRole === "startup" ? "Founder name" : signupRole === "mentor" ? "Mentor name" : "Your name"}</label>
                <input id="founder-name" required minLength={2} maxLength={160} value={form.founder_name} onChange={update("founder_name")} autoComplete="name" />
              </div>
              {signupRole === "startup" && <div className="field">
                <label htmlFor="startup-name">Startup name</label>
                <input id="startup-name" required minLength={2} maxLength={160} value={form.startup_name} onChange={update("startup_name")} autoComplete="organization" />
              </div>}
            </>}

            <div className="field">
              <label htmlFor="account-email">Email address</label>
              <input id="account-email" type="email" required value={form.email} onChange={update("email")} autoComplete="email" />
            </div>

            {mode === "register" && signupRole === "startup" && <>
              <div className="field">
                <label htmlFor="startup-sector">Sector</label>
                <input id="startup-sector" required minLength={2} maxLength={120} placeholder="e.g. AgriTech, HealthTech" value={form.sector} onChange={update("sector")} />
              </div>
              <div className="field">
                <label htmlFor="startup-stage">Startup stage</label>
                <select id="startup-stage" required value={form.stage} onChange={update("stage")}>
                  <option value="" disabled>Select your stage</option>
                  <option>Idea</option>
                  <option>Prototype</option>
                  <option>MVP</option>
                  <option>Early Traction</option>
                  <option>Growth</option>
                </select>
              </div>
            </>}

            {mode === "register" && signupRole === "mentor" && <>
              <div className="field">
                <label htmlFor="mentor-expertise">Mentor expertise</label>
                <input id="mentor-expertise" required minLength={2} maxLength={200} placeholder="e.g. Finance, product strategy" value={form.expertise || ""} onChange={update("expertise")} />
              </div>
              <div className="field">
                <label htmlFor="mentor-organization">Organization</label>
                <input id="mentor-organization" maxLength={160} value={form.organization || ""} onChange={update("organization")} />
              </div>
            </>}

            {mode === "register" && signupRole === "incubator_admin" && <div className="field">
              <label htmlFor="incubator-name">Incubator name</label>
              <input id="incubator-name" required minLength={2} maxLength={160} value={form.organization || ""} onChange={update("organization")} autoComplete="organization" />
            </div>}

            <div className="field">
              <label htmlFor="account-password">Password</label>
              <div style={{ position: "relative" }}>
                <input id="account-password" type={showPassword ? "text" : "password"} required minLength={mode === "register" ? 8 : 1} maxLength={128} value={form.password} onChange={update("password")} autoComplete={mode === "register" ? "new-password" : "current-password"} style={{ width: "100%", paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} title={showPassword ? "Hide password" : "Show password"} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", border: 0, background: "transparent", color: "var(--text-muted)", cursor: "pointer", padding: 4, display: "flex" }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {mode === "register" && <small style={{ color: "var(--text-muted)" }}>Use at least 8 characters.</small>}
            </div>

            {mode === "register" && <div className="field">
              <label htmlFor="confirm-password">Confirm password</label>
              <div style={{ position: "relative" }}>
                <input id="confirm-password" type={showConfirmPassword ? "text" : "password"} required minLength={8} maxLength={128} value={form.confirm_password} onChange={update("confirm_password")} autoComplete="new-password" style={{ width: "100%", paddingRight: 44 }} />
                <button type="button" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"} title={showConfirmPassword ? "Hide password" : "Show password"} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", border: 0, background: "transparent", color: "var(--text-muted)", cursor: "pointer", padding: 4, display: "flex" }}>
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>}

            {error && (
              <div role="alert" style={{ background: "var(--danger-soft)", color: "var(--danger)", padding: "8px 12px", borderRadius: 8, fontSize: "0.82rem" }}>
                {error}
              </div>
            )}

            <button className="btn btn-primary" type="submit" disabled={loading} style={{ justifyContent: "center", padding: "11px", marginTop: 4 }}>
              {loading ? "Please wait…" : mode === "register" ? <><Rocket size={16} /> Create account</> : "Sign in"}
            </button>
          </form>

          {mode === "register" && (
            <p style={{ margin: "14px 0 0", color: "var(--text-muted)", fontSize: "0.78rem" }}>
              {signupRole === "incubator_admin"
                ? "Incubator accounts can manage incubator pages. Create one only for an authorized incubator representative."
                : signupRole === "mentor"
                  ? "This creates a mentor profile and a linked mentor account."
                  : "This creates a startup profile and a linked startup account."}
            </p>
          )}

          {mode === "login" && (
            <div style={{ marginTop: 16, padding: 12, background: "var(--surface-muted)", borderRadius: 10, border: "1px solid var(--border)", fontSize: "0.78rem", color: "var(--text-muted)" }}>
              <strong>Demo credentials</strong>
              {demoAccounts.map((account) => (
                <div key={account.role}>{account.label}: <code>{account.email}</code> / <code>{account.password}</code></div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LoginView;
