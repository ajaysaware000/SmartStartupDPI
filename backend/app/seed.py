from sqlalchemy.orm import Session
from app import models


def seed_database(db: Session) -> None:
    """Populate realistic initial State Startup DPI data if empty."""
    if db.query(models.ProgramCohort).first():
        return

    cohorts = [
        models.ProgramCohort(
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            description="Flagship state cohort for deep-tech, agri-tech, and climate startups.",
            status="Active",
        ),
        models.ProgramCohort(
            program_name="DeepTech & AI Mission",
            cohort_name="Cohort 2026-Q4",
            description="Applied AI, robotics, and med-tech commercialization track.",
            status="Active",
        ),
        models.ProgramCohort(
            program_name="Rural & Agri Innovation",
            cohort_name="Cohort 2027-Q1",
            description="District-level incubation program for agri-value chain startups.",
            status="Active",
        ),
    ]
    db.add_all(cohorts)
    db.flush()

    startups = [
        models.Startup(
            name="KrishiPulse AI",
            founder_name="Ananya Deshmukh",
            email="startup@smartdpi.gov.in",
            sector="AgriTech & AI",
            stage="MVP / Early Traction",
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            district="Belagavi",
            incubator_name="K-Tech Agri TBI",
            problem_statement="AI soil moisture telemetry and precision irrigation for smallholders.",
            ask_amount="₹75 Lakhs",
            readiness_score=86,
        ),
        models.Startup(
            name="MedScan Vision",
            founder_name="Dr. Karthik Rao",
            email="medscan@smartdpi.gov.in",
            sector="HealthTech & DeepTech",
            stage="Pilot Ready",
            program_name="DeepTech & AI Mission",
            cohort_name="Cohort 2026-Q4",
            district="Bengaluru Urban",
            incubator_name="IISc Bio-TBI",
            problem_statement="Point-of-care AI diagnostic screening for rural primary health centers.",
            ask_amount="₹1.5 Crore",
            readiness_score=82,
        ),
        models.Startup(
            name="VoltGrid Micro",
            founder_name="Rohan Kulkarni",
            email="voltgrid@smartdpi.gov.in",
            sector="CleanTech & Energy",
            stage="Prototype",
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            district="Hubballi-Dharwad",
            incubator_name="Deshpande Startups TBI",
            problem_statement="Smart solar DC microgrid controller for rural cold-storage hubs.",
            ask_amount="₹60 Lakhs",
            readiness_score=74,
        ),
        models.Startup(
            name="FinSetu Ledger",
            founder_name="Meera Nair",
            email="finsetu@smartdpi.gov.in",
            sector="FinTech & MSME",
            stage="Revenue Stage",
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            district="Mysuru",
            incubator_name="SJCE-STEP Incubator",
            problem_statement="Automated GST & working capital scoring for district MSMEs.",
            ask_amount="₹1.2 Crore",
            read_score=None,
            readiness_score=89,
        ) if False else models.Startup(
            name="FinSetu Ledger",
            founder_name="Meera Nair",
            email="finsetu@smartdpi.gov.in",
            sector="FinTech & MSME",
            stage="Revenue Stage",
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            district="Mysuru",
            incubator_name="SJCE-STEP Incubator",
            problem_statement="Automated GST & working capital scoring for district MSMEs.",
            ask_amount="₹1.2 Crore",
            readiness_score=89,
        ),
        models.Startup(
            name="AquaSense IoT",
            founder_name="Vikram Hegde",
            email="aquasense@smartdpi.gov.in",
            sector="WaterTech & IoT",
            stage="Idea / Validation",
            program_name="Rural & Agri Innovation",
            cohort_name="Cohort 2027-Q1",
            district="Mangaluru",
            incubator_name="NITK STEP",
            problem_statement="Low-cost aquaculture water-quality sensor network with alerts.",
            ask_amount="₹40 Lakhs",
            readiness_score=68,
        ),
    ]
    db.add_all(startups)
    db.flush()

    mentors = [
        models.Mentor(
            name="Rajeshwari Menon",
            email="mentor@smartdpi.gov.in",
            title="VP Product & AI Strategy",
            organization="IndusAI Labs",
            expertise="AI/ML, AgriTech, Product Scaling",
            areas_of_interest="AI/ML, Precision Agriculture, B2B GTM, Seed Fundraising",
            experience_years=16,
            bio="Former Chief Product Officer helping deep-tech and agri-AI startups reach enterprise scale.",
            linkedin_url="https://linkedin.com/in/rajeshwari-menon",
            availability="Tue & Thu, 3:00 PM - 6:00 PM",
            rating=4.9,
        ),
        models.Mentor(
            name="Arjun Subramanian",
            email="arjun.mentor@smartdpi.gov.in",
            title="Managing Partner",
            organization="Deccan Growth Advisors",
            expertise="Unit Economics, FinTech, Institutional Fundraising",
            areas_of_interest="FinTech, MSME SaaS, Term Sheet Readiness, Financial Modeling",
            experience_years=14,
            bio="Advised 40+ incubated startups through Series A readiness and state grant compliance.",
            linkedin_url="https://linkedin.com/in/arjun-subramanian",
            availability="Mon & Wed, 5:00 PM - 7:00 PM",
            rating=4.8,
        ),
        models.Mentor(
            name="Dr. Kavita Joshi",
            email="kavita.mentor@smartdpi.gov.in",
            title="Clinical & Regulatory Advisor",
            organization="MedBridge Foundation",
            expertise="HealthTech, Regulatory Approvals, IP Strategy",
            areas_of_interest="HealthTech, Medical Devices, CDSCO Compliance, Patent Filing",
            experience_years=18,
            bio="Specialist in clinical validation pathways and public health deployments.",
            linkedin_url="https://linkedin.com/in/kavita-joshi",
            availability="Fri, 11:00 AM - 3:00 PM",
            rating=4.9,
        ),
        models.Mentor(
            name="Siddharth Verma",
            email="siddharth.mentor@smartdpi.gov.in",
            title="CleanTech & Supply Chain Lead",
            organization="GreenGrid Ventures",
            expertise="CleanTech, IoT Hardware, Manufacturing",
            areas_of_interest="CleanTech, Energy Storage, WaterTech, Hardware Supply Chain",
            experience_years=12,
            bio="Supports hardware & climate-tech founders with pilot manufacturing and PSU partnerships.",
            linkedin_url="https://linkedin.com/in/siddharth-verma",
            availability="Wed & Sat, 10:00 AM - 1:00 PM",
            rating=4.7,
        ),
    ]
    db.add_all(mentors)
    db.flush()

    investors = [
        models.Investor(
            name="Nandini Krishnan",
            firm="Sahyadri Seed Fund",
            email="nandini@sahyadrivc.in",
            thesis_sectors="AgriTech, CleanTech, Applied AI",
            ticket_size="₹50L - ₹2Cr",
            stage_focus="Seed / Early Traction",
            location="Bengaluru",
        ),
        models.Investor(
            name="Prashant Malhotra",
            firm="State Innovation Angel Network",
            email="prashant@stateangels.in",
            thesis_sectors="FinTech, HealthTech, SaaS",
            ticket_size="₹25L - ₹1.5Cr",
            stage_focus="Pre-Seed / MVP",
            location="Mysuru & Bengaluru",
        ),
        models.Investor(
            name="Deepak Chawla",
            firm="Bharat DeepTech Partners",
            email="deepak@bharatdeeptech.in",
            thesis_sectors="HealthTech, Robotics, IoT, AI",
            ticket_size="₹1Cr - ₹5Cr",
            stage_focus="Pilot / Pre-Series A",
            location="Hyderabad & Bengaluru",
        ),
    ]
    db.add_all(investors)
    db.flush()

    users = [
        models.UserAccount(
            email="admin@smartdpi.gov.in",
            password="admin123",
            role="incubator_admin",
            display_name="Mission Coordinator (Admin)",
        ),
        models.UserAccount(
            email="startup@smartdpi.gov.in",
            password="startup123",
            role="startup",
            display_name="KrishiPulse AI (Ananya Deshmukh)",
            linked_startup_id=startups[0].id,
        ),
        models.UserAccount(
            email="mentor@smartdpi.gov.in",
            password="mentor123",
            role="mentor",
            display_name="Rajeshwari Menon (Mentor)",
            linked_mentor_id=mentors[0].id,
        ),
    ]
    db.add_all(users)

    # Mentor Allocations (KrishiPulse AI has Mentor 1 and Mentor 2; MedScan has Mentor 1; VoltGrid & AquaSense unallocated!)
    allocs = [
        models.MentorAllocation(
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[0].id,
            mentor_id=mentors[0].id,
            mentor_slot="Mentor 1",
            ai_match_score=95,
            notes="Primary AI & AgriTech product scaling mentor.",
            allocated_date="2026-11-12",
            status="Active",
        ),
        models.MentorAllocation(
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[0].id,
            mentor_id=mentors[1].id,
            mentor_slot="Mentor 2",
            ai_match_score=87,
            notes="Secondary mentor for unit economics & seed round prep.",
            allocated_date="2026-11-18",
            status="Active",
        ),
        models.MentorAllocation(
            program_name="DeepTech & AI Mission",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[1].id,
            mentor_id=mentors[2].id,
            mentor_slot="Mentor 1",
            ai_match_score=96,
            notes="Clinical pilot & CDSCO regulatory compliance track.",
            allocated_date="2026-11-20",
            status="Active",
        ),
        models.MentorAllocation(
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[3].id,
            mentor_id=mentors[1].id,
            mentor_slot="Mentor 1",
            ai_match_score=94,
            notes="FinTech credit underwriting and NBFC partnership mentoring.",
            allocated_date="2026-11-22",
            status="Active",
        ),
    ]
    db.add_all(allocs)

    # Mentor Connect Activities & Startup-wise status
    mc_act1 = models.MentorConnectActivity(
        program_name="State Seed Accelerator",
        cohort_name="Cohort 2026-Q4",
        title="Cohort Kickoff & AI Product Architecture Clinic",
        brief="1-on-1 diagnostic sessions pairing founders with AI and GTM mentors.",
        date="2026-12-18",
        schedule_time="10:30 AM - 01:00 PM",
        meeting_link="https://meet.jit.si/SmartStartupDPI-MentorClinic1",
        meetup_organized=True,
        status="Organized",
    )
    mc_act2 = models.MentorConnectActivity(
        program_name="DeepTech & AI Mission",
        cohort_name="Cohort 2026-Q4",
        title="IP, Clinical & PSU Pilot Readiness Connect",
        brief="Deep-dive guidance on patentability, regulatory clearances, and hospital pilots.",
        date="2026-12-22",
        schedule_time="03:00 PM - 05:00 PM",
        meeting_link="https://meet.jit.si/SmartStartupDPI-DeepTechClinic",
        meetup_organized=False,
        status="Planned",
    )
    db.add_all([mc_act1, mc_act2])
    db.flush()

    db.add_all([
        models.MentorStartupStatus(
            activity_id=mc_act1.id,
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[0].id,
            mentor_id=mentors[0].id,
            discussion_brief="Reviewed edge-AI soil telemetry accuracy and FPO onboarding funnel.",
            status="Completed",
        ),
        models.MentorStartupStatus(
            activity_id=mc_act1.id,
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[3].id,
            mentor_id=mentors[1].id,
            discussion_brief="Evaluated MSME loan underwriting KPIs and cohort unit economics.",
            status="Scheduled",
        ),
    ])

    # Regular Mentorship Sessions
    db.add_all([
        models.RegularMentorshipSession(
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[0].id,
            mentor_id=mentors[0].id,
            session_date="2026-12-10",
            topic="FPO Pilot Pricing & Telemetry Calibration",
            filled_by_startup="Shared pilot feedback from 120 farmers in Belagavi; need pricing tier clarity.",
            filled_by_mentor="Recommended SaaS + hardware bundle at ₹499/acre/season with seasonal discount.",
            filled_by_incubator="Verified meetup attendance and logged state agri-grant alignment.",
            action_plan_summary="Finalize 2-tier pricing deck and sign MoU with Belagavi FPO by Dec 24.",
            action_status="Completed",
            startup_rating=5,
            mentor_rating=5,
            feedback_notes="Highly actionable pricing framework.",
        ),
        models.RegularMentorshipSession(
            program_name="DeepTech & AI Mission",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[1].id,
            mentor_id=mentors[2].id,
            session_date="2026-12-12",
            topic="District Hospital Clinical Validation Protocol",
            filled_by_startup="Uploaded ethics committee checklist and sample diagnostic accuracy report.",
            filled_by_mentor="Reviewed sensitivity metrics; advised adding 2 rural PHC validation sites.",
            filled_by_incubator="Coordinating introduction with State Health Mission nodal officer.",
            action_plan_summary="Submit revised clinical protocol to Ethics Board by Dec 28.",
            action_status="In Progress",
            startup_rating=5,
            mentor_rating=4,
            feedback_notes="Clear regulatory roadmap provided.",
        ),
    ])

    # Investor Connect Activities & Startup Statuses
    ic_act1 = models.InvestorConnectActivity(
        program_name="State Seed Accelerator",
        cohort_name="Cohort 2026-Q4",
        title="State Seed Demo & Angel Pitch-Up",
        brief="Curated 10-minute startup pitches followed by 1-on-1 investor diligence tables.",
        date="2026-12-21",
        schedule_time="02:00 PM - 05:30 PM",
        meeting_link="https://meet.jit.si/SmartStartupDPI-PitchUpQ4",
        pitchup_organized=True,
        status="Organized",
    )
    db.add(ic_act1)
    db.flush()

    db.add_all([
        models.InvestorStartupStatus(
            activity_id=ic_act1.id,
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[0].id,
            investor_id=investors[0].id,
            discussion_brief="Discussed ₹75L seed round and Q1 agri-cooperative expansion.",
            status="Due Diligence",
        ),
        models.InvestorStartupStatus(
            activity_id=ic_act1.id,
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[3].id,
            investor_id=investors[1].id,
            discussion_brief="Strong MRR traction; requested 12-month cohort retention sheet.",
            status="Pitch Done",
        ),
    ])

    db.add(
        models.InvestorFollowupSession(
            program_name="State Seed Accelerator",
            cohort_name="Cohort 2026-Q4",
            startup_id=startups[0].id,
            investor_id=investors[0].id,
            meetup_date="2026-12-14",
            topic="Seed Round Data Room & Unit Economics Deep-Dive",
            filled_by_startup="Shared hardware BOM breakdown, FPO LOIs, and 18-month cash runway.",
            filled_by_investor="Strong conviction on agri-AI moat; checking state co-investment matching scheme.",
            filled_by_incubator="Facilitated State Seed Co-Investment Fund eligibility certificate.",
            action_plan_summary="Upload customer cohort sheet & finalize SAFE term draft by Dec 29.",
            action_status="In Progress",
            investor_feedback="Well-prepared founding team with clear district-level traction.",
            investor_rating=5,
            startup_feedback="Constructive diligence questions and fast turnaround.",
            startup_rating=5,
        )
    )

    # Industrial Bodies & Associations (Market Connect)
    db.add_all([
        models.IndustrialBody(
            name="Confederation of State Industries (CSI)",
            body_type="Industry Body",
            sector_focus="AgriTech, Manufacturing, CleanTech",
            location="Bengaluru & Hubballi",
            contact_person="Raghavendra Bhat",
            contact_email="pilots@csistate.org",
            partnership_program="Enterprise Sandbox & Paid Pilot Track",
            pilot_opportunities="3 paid factory/agri-supply pilots per cohort up to ₹10L.",
            connect_status="Active Partner",
        ),
        models.IndustrialBody(
            name="NASSCOM DeepTech & AI Alliance",
            body_type="Tech Association",
            sector_focus="AI/ML, SaaS, FinTech",
            location="Bengaluru",
            contact_person="Shruti Kapoor",
            contact_email="deeptech@nasscom-alliance.org",
            partnership_program="Global Market Access & MNC Connect",
            pilot_opportunities="Enterprise procurement showcase with 25+ MNC CIOs.",
            connect_status="Active Partner",
        ),
        models.IndustrialBody(
            name="State Healthcare & MedTech Forum",
            body_type="Sector Association",
            sector_focus="HealthTech, BioTech, Diagnostics",
            location="Mysuru & Mangaluru",
            contact_person="Dr. Suresh Kamath",
            contact_email="connect@medtechforum.in",
            partnership_program="Hospital Network Validation Program",
            pilot_opportunities="Clinical trials across 18 member hospitals.",
            connect_status="MoU Signed",
        ),
    ])

    # Startup Mentor EOIs (for Startup Login -> Mentor Connect)
    db.add_all([
        models.StartupMentorEOI(
            startup_id=startups[0].id,
            mentor_id=mentors[0].id,
            preferred_topic="Scaling AI Telemetry across 10 Districts",
            eoi_message="Seeking ongoing guidance on edge-model optimization and FPO distribution.",
            initial_connect_organized=True,
            initial_connect_date="2026-12-05",
            meeting_link="https://meet.jit.si/KrishiPulse-InitialConnect",
            startup_views="Very insightful initial connect; aligned on 90-day pilot KPIs.",
            eoi_status="Accepted",
        ),
        models.StartupMentorEOI(
            startup_id=startups[0].id,
            mentor_id=mentors[3].id,
            preferred_topic="Solar IoT Hardware Supply Chain",
            eoi_message="Looking for sensor enclosure vendor connections and ruggedization tips.",
            initial_connect_organized=False,
            initial_connect_date="2026-12-20",
            meeting_link="https://meet.jit.si/KrishiPulse-HardwareEOI",
            startup_views="",
            eoi_status="Submitted",
        ),
    ])

    # Mentor Appointments
    db.add_all([
        models.MentorAppointment(
            startup_id=startups[0].id,
            mentor_id=mentors[0].id,
            title="Q4 Product Roadmap & Pilot Review",
            appointment_date="2026-12-19",
            appointment_time="04:00 PM",
            meeting_link="https://meet.jit.si/KrishiPulse-Roadmap",
            agenda="Review Belagavi FPO retention and prepare investor demo metrics.",
            status="Scheduled",
            created_by_role="mentor",
        ),
        models.MentorAppointment(
            startup_id=startups[0].id,
            mentor_id=mentors[1].id,
            title="Seed Financial Model Review",
            appointment_date="2026-12-23",
            appointment_time="05:30 PM",
            meeting_link="https://meet.jit.si/KrishiPulse-Finance",
            agenda="Validate 24-month cashflow and state grant co-funding assumptions.",
            status="Scheduled",
            created_by_role="startup",
        ),
    ])

    # Mentor Feedback / Suggestions (About Startup & For Incubators)
    db.add_all([
        models.MentorFeedbackSuggestion(
            mentor_id=mentors[0].id,
            startup_id=startups[0].id,
            target_type="About Startup",
            category="GTM & Product",
            message="KrishiPulse AI should bundle soil alerts in Kannada WhatsApp voice notes to double farmer adoption.",
        ),
        models.MentorFeedbackSuggestion(
            mentor_id=mentors[0].id,
            startup_id=None,
            target_type="For Incubators",
            category="Cohort Operations",
            message="Recommend scheduling a combined Agri-FPO buyer meet before the January Demo Day.",
        ),
    ])

    # Notifications
    db.add_all([
        models.Notification(
            target_role="mentor",
            target_entity_id=mentors[0].id,
            title="Upcoming Appointment: KrishiPulse AI",
            message="Q4 Product Roadmap & Pilot Review scheduled on 2026-12-19 at 04:00 PM.",
            is_read=False,
        ),
        models.Notification(
            target_role="mentor",
            target_entity_id=mentors[0].id,
            title="Incubator Allocation Confirmed",
            message="Assigned as Mentor 1 for KrishiPulse AI (Cohort 2026-Q4).",
            is_read=True,
        ),
        models.Notification(
            target_role="startup",
            target_entity_id=startups[0].id,
            title="New Suggestion from Rajeshwari Menon",
            message="Added GTM & Product suggestion regarding Kannada WhatsApp voice alerts.",
            is_read=False,
        ),
    ])

    db.commit()
    seed_ai_defaults(db)


def seed_ai_defaults(db: Session) -> None:
    """Ensure RAG policy documents and default AI config exist."""
    if not db.query(models.AIConfigSetting).first():
        db.add(
            models.AIConfigSetting(
                provider="local_hybrid",
                model_name="smartdpi-hybrid-v2",
                api_key="",
                endpoint_url="http://127.0.0.1:11434",
            )
        )

    if not db.query(models.PolicyDocument).first():
        db.add_all([
            models.PolicyDocument(
                title="State Startup Seed Grant & Co-Investment Policy 2026",
                category="Funding & Grants",
                source_type="Government Policy",
                content=(
                    "State Seed Grant provides up to ₹50 Lakhs non-dilutive milestone-based funding for DPI-registered startups "
                    "with an active incubator recommendation and minimum AI Readiness Score of 70/100. "
                    "For Angel and VC rounds, the State Co-Investment Fund matches up to 25% of qualified seed investments "
                    "after Pitch-Up evaluation and Data Room verification in Investor Connect."
                ),
            ),
            models.PolicyDocument(
                title="Incubator Mentor Connect & Allocation SOP",
                category="Mentorship Governance",
                source_type="Incubator SOP",
                content=(
                    "Every incubated startup must be allocated a Primary Mentor (Mentor 1) for product/domain strategy "
                    "and an optional Secondary Mentor (Mentor 2) for unit economics, GTM, or fundraising readiness within 14 days of cohort onboarding. "
                    "Regular mentorship meetups require three-party logging: Startup notes, Mentor guidance, Incubator verification, "
                    "and a concrete Action Plan Summary reviewed monthly."
                ),
            ),
            models.PolicyDocument(
                title="Investor Pitch-Up & Due Diligence Facilitation Protocol",
                category="Investor Connect",
                source_type="Mission Guidelines",
                content=(
                    "Startups entering Investor Connect Pitch-Ups must complete at least 2 regular mentorship sessions, "
                    "maintain a validated 18-month financial model, and resolve pending action plans. "
                    "Follow-up meetings require dual feedback from both Investor and Startup to track diligence conversion and readiness."
                ),
            ),
            models.PolicyDocument(
                title="Market Connect & Public Procurement Pilot Scheme",
                category="Market Access",
                source_type="Industry Partnership",
                content=(
                    "Under the State Enterprise Sandbox and Market Connect program, registered Industrial Bodies and MNCs "
                    "sponsor paid pilots up to ₹10 Lakhs for TRL-5+ startups in AgriTech, HealthTech, CleanTech, and DeepTech. "
                    "Incubators facilitate MoUs and pilot validation with sector associations."
                ),
            ),
        ])

    if not db.query(models.AIAgentLog).first():
        db.add(
            models.AIAgentLog(
                action_type="Ecosystem Baseline Scan",
                target_entity="Cohort 2026-Q4",
                summary="Initialized SmartStartupDPI Agentic Monitor: identified 2 unallocated startups and 1 pending EOI for follow-up.",
                status="Completed",
            )
        )

    db.commit()
