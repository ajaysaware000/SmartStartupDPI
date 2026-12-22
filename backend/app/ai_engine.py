from sqlalchemy.orm import Session
from app import models


def compute_mentor_startup_match(startup: models.Startup, mentor: models.Mentor) -> dict:
    """Compute an AI match score and rationale between a startup and a mentor."""
    sector_tokens = {
        tok.strip().lower()
        for tok in f"{startup.sector} {startup.problem_statement} {startup.stage}".replace("/", " ").split()
        if len(tok.strip()) > 2
    }
    mentor_tokens = {
        tok.strip().lower()
        for tok in f"{mentor.expertise} {mentor.areas_of_interest} {mentor.bio}".replace(",", " ").replace("/", " ").split()
        if len(tok.strip()) > 2
    }

    overlap = sorted(sector_tokens.intersection(mentor_tokens))
    base_score = 70
    overlap_bonus = min(22, len(overlap) * 6)
    experience_bonus = min(6, (mentor.experience_years or 5) // 3)
    score = min(98, base_score + overlap_bonus + experience_bonus)

    if overlap:
        reason = f"Strong domain overlap on {', '.join(overlap[:4])} with {mentor.experience_years}+ yrs experience."
    else:
        reason = f"Cross-functional fit in {mentor.expertise} suitable for {startup.stage} scaling."

    return {
        "mentor_id": mentor.id,
        "mentor_name": mentor.name,
        "title": mentor.title,
        "organization": mentor.organization,
        "expertise": mentor.expertise,
        "score": score,
        "reason": reason,
    }


def generate_ai_assistant_reply(
    db: Session,
    prompt: str,
    role: str,
    startup_id: int | None = None,
    mentor_id: int | None = None,
) -> dict:
    """Grounded AI assistant answering questions using live platform data."""
    q = prompt.lower()
    startups = db.query(models.Startup).all()
    mentors = db.query(models.Mentor).all()
    allocations = db.query(models.MentorAllocation).all()
    mentor_sessions = db.query(models.RegularMentorshipSession).all()
    investor_statuses = db.query(models.InvestorStartupStatus).all()
    eois = db.query(models.StartupMentorEOI).all()

    allocated_startup_ids = {a.startup_id for a in allocations}
    unallocated = [s for s in startups if s.id not in allocated_startup_ids]

    if "unallocated" in q or "not allocated" in q or "allocate" in q or "match" in q:
        if startup_id:
            target = next((s for s in startups if s.id == startup_id), None)
            if target:
                ranked = sorted(
                    [compute_mentor_startup_match(target, m) for m in mentors],
                    key=lambda x: x["score"],
                    reverse=True,
                )[:3]
                lines = [
                    f"Top AI-matched mentors for {target.name} ({target.sector}, {target.stage}):"
                ]
                for idx, item in enumerate(ranked, start=1):
                    lines.append(
                        f"{idx}. {item['mentor_name']} ({item['score']}% match) — {item['reason']}"
                    )
                return {"reply": "\n".join(lines), "suggestions": ["Submit EOI to top mentor", "Schedule initial connect"]}

        if unallocated:
            lines = [f"Found {len(unallocated)} startup(s) awaiting mentor allocation:"]
            for s in unallocated[:4]:
                best = max(
                    (compute_mentor_startup_match(s, m) for m in mentors),
                    key=lambda x: x["score"],
                    default=None,
                )
                if best:
                    lines.append(
                        f"- {s.name} ({s.sector}) -> Recommended: {best['mentor_name']} ({best['score']}% match)"
                    )
            return {
                "reply": "\n".join(lines),
                "suggestions": ["Open Allocation of Mentors", "Auto-review unallocated list"],
            }
        return {
            "reply": "All active startups in the cohort currently have at least one allocated mentor.",
            "suggestions": ["Check Regular Mentorship stats", "Review EOI queue"],
        }

    if "investor" in q or "fund" in q or "pitch" in q:
        diligence = [i for i in investor_statuses if i.status in ("Due Diligence", "Term Sheet", "Pitch Scheduled")]
        avg_readiness = round(sum(s.readiness_score for s in startups) / max(1, len(startups)))
        return {
            "reply": (
                f"Investor Connect Snapshot: {len(investor_statuses)} active investor-startup engagements tracked, "
                f"with {len(diligence)} in Pitch/Diligence/Term Sheet stages. "
                f"Average cohort readiness score is {avg_readiness}/100."
            ),
            "suggestions": ["Review Investor Followups", "View Pitch-Up Status"],
        }

    if "mentor" in q or "session" in q or "eoi" in q:
        pending_eois = [e for e in eois if e.eoi_status in ("Submitted", "Shortlisted")]
        completed_actions = [s for s in mentor_sessions if s.action_status == "Completed"]
        return {
            "reply": (
                f"Mentorship Tracker Summary: {len(mentor_sessions)} regular mentorship meetups logged "
                f"({len(completed_actions)} action plans completed) across {len(mentors)} active mentors. "
                f"There are {len(pending_eois)} open Startup EOI requests awaiting follow-up."
            ),
            "suggestions": ["Check Regular Mentorship", "Review Startup EOIs"],
        }

    if role == "mentor" and mentor_id:
        my_allocs = [a for a in allocations if a.mentor_id == mentor_id]
        return {
            "reply": (
                f"Mentor Board Assistant: You are currently mentoring {len(my_allocs)} startup assignment(s). "
                "Ask me about startup readiness, upcoming appointments, or action-plan priorities."
            ),
            "suggestions": ["Check my mentoring schedule", "Summarize startup readiness"],
        }

    return {
        "reply": (
            f"SmartStartupDPI Intelligence Overview: Tracking {len(startups)} startups, {len(mentors)} mentors, "
            f"{len(allocations)} active allocations, and {len(investor_statuses)} investor pitch tracks. "
            "Ask me to match unallocated startups, summarize investor pipelines, or review mentorship progress."
        ),
        "suggestions": [
            "Recommend mentors for unallocated startups",
            "Summarize Investor Connect pipeline",
            "Show Regular Mentorship statistics",
        ],
    }
