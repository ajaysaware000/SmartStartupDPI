import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Handshake,
  BriefcaseBusiness,
  Store,
  Rocket,
  UserCheck,
  ShieldCheck,
  Sparkles,
  LogOut,
} from "lucide-react";
import api from "./services/api";
import LoginView from "./components/LoginView";
import AIAssistantDrawer from "./components/AIAssistantDrawer";
import MissionOverview from "./pages/MissionOverview";
import MentorConnectTracker from "./pages/MentorConnectTracker";
import InvestorConnectTracker from "./pages/InvestorConnectTracker";
import MarketConnectPage from "./pages/MarketConnectPage";
import StartupPortal from "./pages/StartupPortal";
import MentorPortal from "./pages/MentorPortal";

const DEFAULT_PAGE_BY_ROLE = {
  incubator_admin: "overview",
  startup: "startup_portal",
  mentor: "mentor_dashboard",
};

const ROLE_LABELS = {
  incubator_admin: "incubator",
  startup: "startup",
  mentor: "mentor",
};

function visibleAccountName(user) {
  const name = user.display_name || "";
  if (user.role === "incubator_admin" && /\s\((Admin|Incubator Admin)\)$/i.test(name)) {
    return `Incubator (${name.replace(/\s\((Admin|Incubator Admin)\)$/i, "")})`;
  }
  if (user.role === "mentor" && /\s\(Mentor\)$/i.test(name)) {
    return name.replace(/\s\(Mentor\)$/i, "");
  }
  return name;
}

function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("overview");
  const [aiOpen, setAiOpen] = useState(false);
  const [health, setHealth] = useState("Checking...");

  useEffect(() => {
    api
      .get("/health")
      .then((res) => setHealth(res.data?.status || "Healthy"))
      .catch(() => setHealth("Disconnected"));
  }, []);

  const handleLogin = (loggedUser) => {
    setUser(loggedUser);
    setActivePage(DEFAULT_PAGE_BY_ROLE[loggedUser.role] || "overview");
  };

  if (!user) {
    return <LoginView onLogin={handleLogin} />;
  }

  const navItems =
    user.role === "incubator_admin"
      ? [
          { section: "COMMAND CENTER", id: "overview", label: "Mission Overview", icon: LayoutDashboard },
          { section: "FACILITATION TRACKERS", id: "mentor_tracker", label: "Mentor Connect & Tracker", icon: Handshake },
          { section: "FACILITATION TRACKERS", id: "investor_tracker", label: "Investor Connect & Tracker", icon: BriefcaseBusiness },
          { section: "ECOSYSTEM & PORTALS", id: "market_connect", label: "Market Connect", icon: Store },
          { section: "ECOSYSTEM & PORTALS", id: "startup_portal", label: "Startup Dashboard", icon: Rocket },
          { section: "ECOSYSTEM & PORTALS", id: "mentor_portal", label: "Mentor Dashboard Board", icon: UserCheck },
        ]
      : user.role === "startup"
      ? [
          { section: "STARTUP MANAGEMENT", id: "startup_portal", label: "Startup Dashboard", icon: LayoutDashboard },
          { section: "STARTUP MANAGEMENT", id: "startup_profile", label: "Company Profile", icon: Rocket },
          { section: "STARTUP MANAGEMENT", id: "startup_portfolio", label: "Mentor Portfolio", icon: BriefcaseBusiness },
          { section: "STARTUP MANAGEMENT", id: "startup_mentors", label: "Mentor Connect", icon: Handshake },
          { section: "STARTUP MANAGEMENT", id: "startup_eoi", label: "Startup EOI", icon: UserCheck },
          { section: "STARTUP MANAGEMENT", id: "startup_meetings", label: "Meetings", icon: Store },
          { section: "STARTUP MANAGEMENT", id: "startup_milestones", label: "Milestones & Progress", icon: Rocket },
          { section: "STARTUP MANAGEMENT", id: "startup_documents", label: "Documents", icon: Store },
          { section: "STARTUP MANAGEMENT", id: "startup_funding", label: "Funding", icon: BriefcaseBusiness },
          { section: "STARTUP MANAGEMENT", id: "startup_support", label: "Incubator & Support", icon: UserCheck },
          { section: "STARTUP MANAGEMENT", id: "startup_performance", label: "Performance & Reports", icon: LayoutDashboard },
          { section: "STARTUP MANAGEMENT", id: "startup_ai", label: "AI Startup Evaluation", icon: Sparkles },
          { section: "STARTUP MANAGEMENT", id: "startup_notifications", label: "Notifications", icon: UserCheck },
        ]
      : [
          { section: "MENTOR MANAGEMENT", id: "mentor_dashboard", label: "Mentor Dashboard", icon: LayoutDashboard },
          { section: "MENTOR MANAGEMENT", id: "mentor_profile", label: "Profile", icon: UserCheck },
          { section: "MENTOR MANAGEMENT", id: "mentor_portfolio", label: "Portfolio", icon: BriefcaseBusiness },
          { section: "MENTOR MANAGEMENT", id: "mentor_startup_eoi", label: "Startup EOI", icon: Rocket },
          { section: "MENTOR MANAGEMENT", id: "mentor_connections", label: "Startup / Incubator Connect", icon: Handshake },
          { section: "MENTOR MANAGEMENT", id: "mentor_reports", label: "Feedback & Reports", icon: LayoutDashboard },
          { section: "MENTOR MANAGEMENT", id: "mentor_notifications", label: "Notifications", icon: Sparkles },
        ];


  const renderPage = () => {
    switch (activePage) {
      case "overview":
        return <MissionOverview onNavigate={setActivePage} />;
      case "mentor_tracker":
        return <MentorConnectTracker />;
      case "investor_tracker":
        return <InvestorConnectTracker />;
      case "market_connect":
        return <MarketConnectPage onNavigate={user.role === "incubator_admin" ? setActivePage : null} />;
      case "startup_portal":
      case "startup_profile":
      case "startup_portfolio":
      case "startup_mentors":
      case "startup_eoi":
      case "startup_meetings":
      case "startup_milestones":
      case "startup_documents":
      case "startup_funding":
      case "startup_support":
      case "startup_performance":
      case "startup_ai":
      case "startup_notifications": {
        const startupTabs = {
          startup_portal: "overview", startup_profile: "profile", startup_portfolio: "allocated",
          startup_mentors: "mentors", startup_eoi: "eoi", startup_meetings: "schedule",
          startup_milestones: "milestones", startup_documents: "documents", startup_funding: "funding",
          startup_support: "support", startup_performance: "performance", startup_ai: "ai_evaluation",
          startup_notifications: "notifications",
        };
        return <StartupPortal startupId={user.linked_startup_id} initialTab={startupTabs[activePage]} />;
      }
      case "mentor_portal":
        return <MentorPortal mentorId={user.role === "mentor" ? user.linked_mentor_id : null} />;
      case "mentor_dashboard":
      case "mentor_profile":
      case "mentor_portfolio":
      case "mentor_startup_eoi":
      case "mentor_connections":
      case "mentor_reports":
      case "mentor_notifications": {
        const mentorTabs = {
          mentor_dashboard: "portfolio",
          mentor_profile: "profile",
          mentor_portfolio: "portfolio",
          mentor_startup_eoi: "startup_eoi",
          mentor_connections: "connections",
          mentor_reports: "feedback",
          mentor_notifications: "notifications",
        };
        return <MentorPortal mentorId={user.linked_mentor_id} initialTab={mentorTabs[activePage]} />;
      }
      default:
        return <MissionOverview onNavigate={setActivePage} />;
    }
  };

  const currentLabel = user.role === "mentor" ? "Mentor Dashboard" : user.role === "startup" ? "Startup Dashboard" : navItems.find((n) => n.id === activePage)?.label || "SmartStartupDPI";

  return (
    <div className="app-shell">
      <header className="sidebar">
        <div className="brand-box">
          <div className="brand-icon">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h2>Smart Startup Mission</h2>
            <span>SmartStartupDPI v2.0</span>
          </div>
        </div>

        <nav className="horizontal-nav" aria-label={`${ROLE_LABELS[user.role] || "User"} navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return <button key={item.id} type="button" title={item.label}
              className={`nav-btn ${activePage === item.id ? "active" : ""}`}
              onClick={() => setActivePage(item.id)}><Icon size={17} /><span>{item.label}</span></button>;
          })}
        </nav>
        <div className="sidebar-footer">
          <span className={`badge ${health === "Healthy" ? "badge-green" : "badge-red"} api-status`}>API: {health}</span>
          <button className="btn btn-primary btn-sm" type="button" onClick={() => setAiOpen(true)}><Sparkles size={14} /> AI Copilot</button>
          <button
            type="button"
            className="btn btn-outline btn-sm switch-role"
            title={`${visibleAccountName(user)} · ${ROLE_LABELS[user.role] || user.role.replaceAll("_", " ")}`}
            onClick={() => setUser(null)}
          >
            <LogOut size={15} /> Switch Role
          </button>
        </div>
      </header>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <h1>{currentLabel}</h1>
            
          </div>
        </header>

        <div className="page-body">{renderPage()}</div>
      </main>

      <AIAssistantDrawer open={aiOpen} onClose={() => setAiOpen(false)} user={user} />
    </div>
  );
}

export default App;
