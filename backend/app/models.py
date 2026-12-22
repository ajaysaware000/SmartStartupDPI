from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint, JSON
from app.database import Base


class UserAccount(Base):
    __tablename__ = "user_accounts"
    __table_args__ = (UniqueConstraint("email", "role", name="uq_user_accounts_email_role"),)

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(160), nullable=False, index=True)
    password = Column(String(160), nullable=False)
    role = Column(String(40), nullable=False)  # incubator_admin | startup | mentor
    display_name = Column(String(160), nullable=False)
    linked_startup_id = Column(Integer, ForeignKey("startups.id"), nullable=True)
    linked_mentor_id = Column(Integer, ForeignKey("mentors.id"), nullable=True)


class ProgramCohort(Base):
    __tablename__ = "program_cohorts"

    id = Column(Integer, primary_key=True, index=True)
    program_name = Column(String(160), nullable=False)
    cohort_name = Column(String(120), nullable=False)
    description = Column(Text, default="")
    status = Column(String(40), default="Active")


class Startup(Base):
    __tablename__ = "startups"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False)
    founder_name = Column(String(160), nullable=False)
    email = Column(String(160), unique=True, nullable=False)
    sector = Column(String(120), nullable=False)
    stage = Column(String(80), nullable=False)
    program_name = Column(String(160), nullable=False)
    cohort_name = Column(String(120), nullable=False)
    district = Column(String(120), default="Bengaluru Urban")
    incubator_name = Column(String(160), default="State Innovation TBI")
    problem_statement = Column(Text, default="")
    ask_amount = Column(String(80), default="₹50 Lakhs")
    readiness_score = Column(Integer, default=75)
    status = Column(String(40), default="Active")


class StartupWorkspaceRecord(Base):
    """Milestone, document, funding, support, and report entries for a startup portal."""
    __tablename__ = "startup_workspace_records"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    kind = Column(String(60), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    status = Column(String(80), default="Active")
    data = Column(JSON, default=dict, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Mentor(Base):
    __tablename__ = "mentors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False)
    email = Column(String(160), unique=True, nullable=False)
    title = Column(String(160), default="Principal Mentor")
    organization = Column(String(160), default="Industry Network")
    expertise = Column(String(200), nullable=False)
    areas_of_interest = Column(Text, default="")
    experience_years = Column(Integer, default=10)
    bio = Column(Text, default="")
    linkedin_url = Column(String(255), default="")
    availability = Column(String(160), default="Tue & Thu, 4:00 PM - 6:00 PM")
    rating = Column(Float, default=4.8)
    status = Column(String(40), default="Active")
    sector = Column(String(160), default="")
    profile_links = Column(Text, default="")
    availability_days = Column(String(200), default="")
    meeting_mode = Column(String(40), default="Online")
    max_startups = Column(Integer, default=3)


class Investor(Base):
    __tablename__ = "investors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False)
    firm = Column(String(160), nullable=False)
    email = Column(String(160), unique=True, nullable=False)
    thesis_sectors = Column(String(255), nullable=False)
    ticket_size = Column(String(120), default="₹50L - ₹3Cr")
    stage_focus = Column(String(120), default="Seed / Pre-Series A")
    location = Column(String(120), default="Bengaluru")
    investor_type = Column(String(120), default="Angel Investor")
    profile_links = Column(Text, default="")
    status = Column(String(40), default="Active")


class MentorConnectActivity(Base):
    __tablename__ = "mentor_connect_activities"

    id = Column(Integer, primary_key=True, index=True)
    program_name = Column(String(160), nullable=False)
    cohort_name = Column(String(120), nullable=False)
    title = Column(String(200), nullable=False)
    brief = Column(Text, default="")
    date = Column(String(40), nullable=False)
    schedule_time = Column(String(60), nullable=False)
    meeting_link = Column(String(255), default="")
    meetup_organized = Column(Boolean, default=False)
    status = Column(String(40), default="Planned")


class MentorStartupStatus(Base):
    __tablename__ = "mentor_startup_statuses"

    id = Column(Integer, primary_key=True, index=True)
    activity_id = Column(Integer, ForeignKey("mentor_connect_activities.id"), nullable=True)
    program_name = Column(String(160), nullable=False)
    cohort_name = Column(String(120), nullable=False)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False)
    mentor_id = Column(Integer, ForeignKey("mentors.id"), nullable=False)
    discussion_brief = Column(Text, default="")
    status = Column(String(40), default="Scheduled")


class MentorConnectRequest(Base):
    __tablename__ = "mentor_connect_requests"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False, index=True)
    mentor_id = Column(Integer, ForeignKey("mentors.id"), nullable=False, index=True)
    requested_topic = Column(String(200), nullable=False)
    preferred_date = Column(String(40), default="")
    request_date = Column(String(40), default="")
    status = Column(String(40), default="Pending")


class MentorAllocation(Base):
    __tablename__ = "mentor_allocations"

    id = Column(Integer, primary_key=True, index=True)
    program_name = Column(String(160), nullable=False)
    cohort_name = Column(String(120), nullable=False)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False)
    mentor_id = Column(Integer, ForeignKey("mentors.id"), nullable=False)
    mentor_slot = Column(String(60), default="Mentor 1")  # Mentor 1 | Mentor 2 | Domain Expert
    ai_match_score = Column(Integer, default=85)
    notes = Column(Text, default="")
    allocated_date = Column(String(40), default="")
    mentorship_category = Column(String(120), default="General Mentorship")
    start_date = Column(String(40), default="")
    end_date = Column(String(40), default="")
    status = Column(String(40), default="Active")


class RegularMentorshipSession(Base):
    __tablename__ = "regular_mentorship_sessions"

    id = Column(Integer, primary_key=True, index=True)
    program_name = Column(String(160), nullable=False)
    cohort_name = Column(String(120), nullable=False)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False)
    mentor_id = Column(Integer, ForeignKey("mentors.id"), nullable=False)
    session_date = Column(String(40), nullable=False)
    topic = Column(String(200), nullable=False)
    filled_by_startup = Column(Text, default="")
    filled_by_mentor = Column(Text, default="")
    filled_by_incubator = Column(Text, default="")
    action_plan_summary = Column(Text, default="")
    action_status = Column(String(40), default="In Progress")
    startup_rating = Column(Integer, default=5)
    mentor_rating = Column(Integer, default=5)
    feedback_notes = Column(Text, default="")
    attendance = Column(String(40), default="Not Recorded")
    follow_up_date = Column(String(40), default="")
    success_notes = Column(Text, default="")


class InvestorConnectActivity(Base):
    __tablename__ = "investor_connect_activities"

    id = Column(Integer, primary_key=True, index=True)
    program_name = Column(String(160), nullable=False)
    cohort_name = Column(String(120), nullable=False)
    title = Column(String(200), nullable=False)
    brief = Column(Text, default="")
    date = Column(String(40), nullable=False)
    schedule_time = Column(String(60), nullable=False)
    meeting_link = Column(String(255), default="")
    application_deadline = Column(String(40), default="")
    investment_range = Column(String(120), default="")
    investment_stage = Column(String(80), default="")
    investor_theme = Column(String(200), default="")
    investor_links = Column(Text, default="")
    eoi_application_link = Column(String(500), default="")
    pitchup_organized = Column(Boolean, default=False)
    status = Column(String(40), default="Planned")


class InvestorStartupStatus(Base):
    __tablename__ = "investor_startup_statuses"

    id = Column(Integer, primary_key=True, index=True)
    activity_id = Column(Integer, ForeignKey("investor_connect_activities.id"), nullable=True)
    program_name = Column(String(160), nullable=False)
    cohort_name = Column(String(120), nullable=False)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False)
    investor_id = Column(Integer, ForeignKey("investors.id"), nullable=False)
    discussion_brief = Column(Text, default="")
    status = Column(String(40), default="Pitch Scheduled")
    funding_requested = Column(Float, default=0)
    funding_committed = Column(Float, default=0)
    funding_date = Column(String(40), default="")
    outcome = Column(String(120), default="")


class InvestorFollowupSession(Base):
    __tablename__ = "investor_followup_sessions"

    id = Column(Integer, primary_key=True, index=True)
    program_name = Column(String(160), nullable=False)
    cohort_name = Column(String(120), nullable=False)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False)
    investor_id = Column(Integer, ForeignKey("investors.id"), nullable=False)
    meetup_date = Column(String(40), nullable=False)
    topic = Column(String(200), nullable=False)
    filled_by_startup = Column(Text, default="")
    filled_by_investor = Column(Text, default="")
    filled_by_incubator = Column(Text, default="")
    action_plan_summary = Column(Text, default="")
    action_status = Column(String(40), default="In Progress")
    investor_feedback = Column(Text, default="")
    investor_rating = Column(Integer, default=5)
    startup_feedback = Column(Text, default="")
    startup_rating = Column(Integer, default=5)
    discussion_notes = Column(Text, default="")
    next_action = Column(Text, default="")
    follow_up_date = Column(String(40), default="")


class IndustrialBody(Base):
    __tablename__ = "industrial_bodies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    body_type = Column(String(120), nullable=False)
    sector_focus = Column(String(200), nullable=False)
    location = Column(String(120), default="Statewide")
    contact_person = Column(String(160), default="")
    contact_email = Column(String(160), default="")
    partnership_program = Column(String(200), default="")
    pilot_opportunities = Column(Text, default="")
    connect_status = Column(String(40), default="Active Partner")


class StartupMentorEOI(Base):
    __tablename__ = "startup_mentor_eois"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False)
    mentor_id = Column(Integer, ForeignKey("mentors.id"), nullable=False)
    preferred_topic = Column(String(200), default="")
    eoi_message = Column(Text, default="")
    initial_connect_organized = Column(Boolean, default=False)
    initial_connect_date = Column(String(40), default="")
    meeting_link = Column(String(255), default="")
    startup_views = Column(Text, default="")
    eoi_status = Column(String(40), default="Submitted")  # Submitted | Shortlisted | Initial Connect Done | Accepted | Declined


class MentorAppointment(Base):
    __tablename__ = "mentor_appointments"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=False)
    mentor_id = Column(Integer, ForeignKey("mentors.id"), nullable=False)
    title = Column(String(200), nullable=False)
    appointment_date = Column(String(40), nullable=False)
    appointment_time = Column(String(40), nullable=False)
    meeting_link = Column(String(255), default="")
    agenda = Column(Text, default="")
    status = Column(String(40), default="Scheduled")
    created_by_role = Column(String(40), default="mentor")


class MentorFeedbackSuggestion(Base):
    __tablename__ = "mentor_feedback_suggestions"

    id = Column(Integer, primary_key=True, index=True)
    mentor_id = Column(Integer, ForeignKey("mentors.id"), nullable=False)
    startup_id = Column(Integer, ForeignKey("startups.id"), nullable=True)
    target_type = Column(String(60), nullable=False)  # About Startup | For Incubators
    category = Column(String(120), default="Strategic Guidance")
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    target_role = Column(String(40), nullable=False)  # incubator_admin | startup | mentor
    target_entity_id = Column(Integer, nullable=True)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class PolicyDocument(Base):
    __tablename__ = "policy_documents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    category = Column(String(100), default="State Startup Policy")
    content = Column(Text, nullable=False)
    source_type = Column(String(60), default="Policy SOP")
    created_at = Column(DateTime, default=datetime.utcnow)


class AIConfigSetting(Base):
    __tablename__ = "ai_config_settings"

    id = Column(Integer, primary_key=True, index=True)
    provider = Column(String(60), default="local_hybrid")  # local_hybrid | gemini | openai | ollama
    model_name = Column(String(120), default="smartdpi-hybrid-v2")
    api_key = Column(String(255), default="")
    endpoint_url = Column(String(255), default="http://127.0.0.1:11434")
    updated_at = Column(DateTime, default=datetime.utcnow)


class AIAgentLog(Base):
    __tablename__ = "ai_agent_logs"

    id = Column(Integer, primary_key=True, index=True)
    action_type = Column(String(100), nullable=False)
    target_entity = Column(String(160), nullable=False)
    summary = Column(Text, nullable=False)
    status = Column(String(40), default="Executed")
    created_at = Column(DateTime, default=datetime.utcnow)
