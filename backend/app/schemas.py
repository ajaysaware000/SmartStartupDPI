from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator


class LoginRequest(BaseModel):
    email: str
    password: str
    role: str


class StartupWorkspaceRecordPayload(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    status: str = Field(default="Active", max_length=80)
    data: dict = Field(default_factory=dict)


class StartupProfileUpdate(BaseModel):
    data: dict = Field(default_factory=dict)


class RegisterRequest(BaseModel):
    role: Literal["incubator_admin", "startup", "mentor"] = "startup"
    founder_name: str = Field(default="", max_length=160)
    startup_name: str = Field(default="", max_length=160)
    email: str = Field(min_length=5, max_length=160)
    password: str = Field(min_length=8, max_length=128)
    sector: str = Field(default="", max_length=120)
    stage: str = Field(default="", max_length=80)
    expertise: str = Field(default="", max_length=200)
    organization: str = Field(default="", max_length=160)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        value = value.strip().lower()
        if "@" not in value or "." not in value.rsplit("@", 1)[-1]:
            raise ValueError("Enter a valid email address")
        return value


class MentorConnectActivityCreate(BaseModel):
    program_name: str
    cohort_name: str
    title: str
    brief: str = ""
    date: str
    schedule_time: str
    meeting_link: str = ""
    meetup_organized: bool = False
    status: str = "Planned"


class MentorConnectActivityUpdate(BaseModel):
    meetup_organized: Optional[bool] = None
    status: Optional[str] = None
    brief: Optional[str] = None
    date: Optional[str] = None
    schedule_time: Optional[str] = None
    meeting_link: Optional[str] = None


class MentorStartupStatusCreate(BaseModel):
    activity_id: Optional[int] = None
    program_name: str
    cohort_name: str
    startup_id: int
    mentor_id: int
    discussion_brief: str = ""
    status: str = "Scheduled"


class MentorStartupStatusUpdate(BaseModel):
    discussion_brief: Optional[str] = None
    status: Optional[str] = None


class MentorConnectRequestCreate(BaseModel):
    startup_id: int
    mentor_id: int
    requested_topic: str
    preferred_date: str = ""


class MentorConnectRequestUpdate(BaseModel):
    status: Optional[str] = None
    preferred_date: Optional[str] = None


class MentorAllocationCreate(BaseModel):
    program_name: str
    cohort_name: str
    startup_id: int
    mentor_id: int
    mentor_slot: str = "Mentor 1"
    notes: str = ""
    allocated_date: str = ""
    mentorship_category: str = "General Mentorship"
    start_date: str = ""
    end_date: str = ""


class RegularMentorshipCreate(BaseModel):
    program_name: str
    cohort_name: str
    startup_id: int
    mentor_id: int
    session_date: str
    topic: str
    filled_by_startup: str = ""
    filled_by_mentor: str = ""
    filled_by_incubator: str = ""
    action_plan_summary: str = ""
    action_status: str = "In Progress"
    startup_rating: int = 5
    mentor_rating: int = 5
    feedback_notes: str = ""
    attendance: str = "Not Recorded"
    follow_up_date: str = ""
    success_notes: str = ""


class RegularMentorshipUpdate(BaseModel):
    filled_by_startup: Optional[str] = None
    filled_by_mentor: Optional[str] = None
    filled_by_incubator: Optional[str] = None
    action_plan_summary: Optional[str] = None
    action_status: Optional[str] = None
    startup_rating: Optional[int] = None
    mentor_rating: Optional[int] = None
    feedback_notes: Optional[str] = None
    attendance: Optional[str] = None
    follow_up_date: Optional[str] = None
    success_notes: Optional[str] = None


class MentorDirectoryUpdate(BaseModel):
    sector: Optional[str] = None
    profile_links: Optional[str] = None
    availability_days: Optional[str] = None
    meeting_mode: Optional[str] = None
    max_startups: Optional[int] = None


class InvestorConnectActivityCreate(BaseModel):
    program_name: str
    cohort_name: str
    title: str
    brief: str = ""
    date: str
    schedule_time: str
    meeting_link: str = ""
    application_deadline: str = ""
    investment_range: str = ""
    investment_stage: str = ""
    investor_theme: str = ""
    investor_links: str = ""
    eoi_application_link: str = ""
    pitchup_organized: bool = False
    status: str = "Planned"


class InvestorConnectActivityUpdate(BaseModel):
    pitchup_organized: Optional[bool] = None
    status: Optional[str] = None
    brief: Optional[str] = None
    application_deadline: Optional[str] = None
    investment_range: Optional[str] = None
    investment_stage: Optional[str] = None
    investor_theme: Optional[str] = None
    investor_links: Optional[str] = None
    eoi_application_link: Optional[str] = None


class InvestorStartupStatusCreate(BaseModel):
    activity_id: Optional[int] = None
    program_name: str
    cohort_name: str
    startup_id: int
    investor_id: int
    discussion_brief: str = ""
    status: str = "Pitch Scheduled"
    funding_requested: float = 0
    funding_committed: float = 0
    funding_date: str = ""
    outcome: str = ""


class InvestorStartupStatusUpdate(BaseModel):
    discussion_brief: Optional[str] = None
    status: Optional[str] = None
    funding_requested: Optional[float] = None
    funding_committed: Optional[float] = None
    funding_date: Optional[str] = None
    outcome: Optional[str] = None


class InvestorFollowupCreate(BaseModel):
    program_name: str
    cohort_name: str
    startup_id: int
    investor_id: int
    meetup_date: str
    topic: str
    filled_by_startup: str = ""
    filled_by_investor: str = ""
    filled_by_incubator: str = ""
    action_plan_summary: str = ""
    action_status: str = "In Progress"
    investor_feedback: str = ""
    investor_rating: int = 5
    startup_feedback: str = ""
    startup_rating: int = 5
    discussion_notes: str = ""
    next_action: str = ""
    follow_up_date: str = ""


class InvestorFollowupUpdate(BaseModel):
    filled_by_startup: Optional[str] = None
    filled_by_investor: Optional[str] = None
    filled_by_incubator: Optional[str] = None
    action_plan_summary: Optional[str] = None
    action_status: Optional[str] = None
    investor_feedback: Optional[str] = None
    investor_rating: Optional[int] = None
    startup_feedback: Optional[str] = None
    startup_rating: Optional[int] = None
    discussion_notes: Optional[str] = None
    next_action: Optional[str] = None
    follow_up_date: Optional[str] = None


class InvestorDirectoryUpdate(BaseModel):
    investor_type: Optional[str] = None
    thesis_sectors: Optional[str] = None
    ticket_size: Optional[str] = None
    stage_focus: Optional[str] = None
    location: Optional[str] = None
    profile_links: Optional[str] = None
    status: Optional[str] = None


class IndustrialBodyCreate(BaseModel):
    name: str
    body_type: str
    sector_focus: str
    location: str = "Statewide"
    contact_person: str = ""
    contact_email: str = ""
    partnership_program: str = ""
    pilot_opportunities: str = ""
    connect_status: str = "Active Partner"


class StartupMentorEOICreate(BaseModel):
    startup_id: int
    mentor_id: int
    preferred_topic: str = ""
    eoi_message: str = ""
    initial_connect_date: str = ""
    meeting_link: str = ""


class StartupMentorEOIUpdate(BaseModel):
    preferred_topic: Optional[str] = None
    eoi_message: Optional[str] = None
    initial_connect_organized: Optional[bool] = None
    initial_connect_date: Optional[str] = None
    meeting_link: Optional[str] = None
    startup_views: Optional[str] = None
    eoi_status: Optional[str] = None


class MentorProfileUpdate(BaseModel):
    name: Optional[str] = None
    title: Optional[str] = None
    organization: Optional[str] = None
    expertise: Optional[str] = None
    areas_of_interest: Optional[str] = None
    experience_years: Optional[int] = None
    bio: Optional[str] = None
    linkedin_url: Optional[str] = None
    availability: Optional[str] = None


class MentorPortfolioUpdate(BaseModel):
    notes: Optional[str] = None
    status: Optional[str] = None


class MentorAppointmentCreate(BaseModel):
    startup_id: int
    mentor_id: int
    title: str
    appointment_date: str
    appointment_time: str
    meeting_link: str = ""
    agenda: str = ""
    status: str = "Scheduled"
    created_by_role: str = "mentor"


class MentorAppointmentUpdate(BaseModel):
    status: Optional[str] = None
    appointment_date: Optional[str] = None
    appointment_time: Optional[str] = None
    meeting_link: Optional[str] = None


class MentorFeedbackCreate(BaseModel):
    mentor_id: int
    startup_id: Optional[int] = None
    target_type: str  # "About Startup" | "For Incubators"
    category: str = "Strategic Guidance"
    message: str


class AIAssistantQuery(BaseModel):
    prompt: str
    role: str = "incubator_admin"
    startup_id: Optional[int] = None
    mentor_id: Optional[int] = None
    language: str = "English"


class PolicyDocumentCreate(BaseModel):
    title: str
    category: str = "State Startup Policy"
    content: str
    source_type: str = "Uploaded Document"


class AIConfigUpdate(BaseModel):
    provider: str = "local_hybrid"
    model_name: str = "smartdpi-hybrid-v2"
    api_key: Optional[str] = ""
    endpoint_url: str = "http://127.0.0.1:11434"


class AISessionSummarizeRequest(BaseModel):
    session_kind: str = "Regular Mentorship"
    topic: str = ""
    startup_name: str = ""
    counterparty_name: str = ""
    startup_notes: str = ""
    counterparty_notes: str = ""


class AIDraftRequest(BaseModel):
    draft_type: str  # "eoi" | "suggestion"
    startup_id: Optional[int] = None
    mentor_id: Optional[int] = None
    target_type: str = "About Startup"
    raw_notes: str = ""
