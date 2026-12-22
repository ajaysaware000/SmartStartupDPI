from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import re
from app import models, schemas
from app.database import get_db

router = APIRouter(prefix="/api/investor-tracker", tags=["Investor Connect & Tracker"])


@router.get("/matches")
def list_startup_investor_matches(db: Session = Depends(get_db)):
    investors = db.query(models.Investor).all()
    startups = db.query(models.Startup).all()

    def terms(value: str) -> set[str]:
        return {word for word in re.findall(r"[a-z0-9]+", (value or "").lower()) if len(word) > 2}

    matches = []
    for investor in investors:
        sectors = terms(investor.thesis_sectors)
        stages = terms(investor.stage_focus)
        places = terms(investor.location)
        for startup in startups:
            sector_hits = sectors & terms(startup.sector)
            stage_hits = stages & terms(startup.stage)
            location_hits = places & terms(startup.district)
            score = 35 + (40 if sector_hits else 0) + (20 if stage_hits else 0) + (5 if location_hits else 0)
            reasons = []
            if sector_hits:
                reasons.append(f"sector overlap: {', '.join(sorted(sector_hits))}")
            if stage_hits:
                reasons.append(f"stage overlap: {', '.join(sorted(stage_hits))}")
            if location_hits:
                reasons.append(f"location overlap: {', '.join(sorted(location_hits))}")
            matches.append({
                "investor_id": investor.id,
                "investor_name": investor.name,
                "startup_id": startup.id,
                "startup_name": startup.name,
                "startup_sector": startup.sector,
                "startup_stage": startup.stage,
                "score": min(score, 100),
                "reason": "; ".join(reasons) if reasons else "No direct preference overlap; review this potential match manually.",
            })
    return sorted(matches, key=lambda item: item["score"], reverse=True)


@router.get("/activities")
def list_activities(program_name: str | None = None, cohort_name: str | None = None, db: Session = Depends(get_db)):
    query = db.query(models.InvestorConnectActivity)
    if program_name:
        query = query.filter(models.InvestorConnectActivity.program_name == program_name)
    if cohort_name:
        query = query.filter(models.InvestorConnectActivity.cohort_name == cohort_name)
    return query.order_by(models.InvestorConnectActivity.id.desc()).all()


@router.post("/activities")
def create_activity(payload: schemas.InvestorConnectActivityCreate, db: Session = Depends(get_db)):
    item = models.InvestorConnectActivity(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/activities/{activity_id}")
def update_activity(activity_id: int, payload: schemas.InvestorConnectActivityUpdate, db: Session = Depends(get_db)):
    item = db.query(models.InvestorConnectActivity).filter(models.InvestorConnectActivity.id == activity_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Investor activity not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/activities/{activity_id}")
def delete_activity(activity_id: int, db: Session = Depends(get_db)):
    item = db.query(models.InvestorConnectActivity).filter(models.InvestorConnectActivity.id == activity_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Investor activity not found")
    db.delete(item)
    db.commit()
    return {"deleted": True}


@router.get("/startup-statuses")
def list_startup_statuses(program_name: str | None = None, cohort_name: str | None = None, db: Session = Depends(get_db)):
    query = db.query(models.InvestorStartupStatus)
    if program_name:
        query = query.filter(models.InvestorStartupStatus.program_name == program_name)
    if cohort_name:
        query = query.filter(models.InvestorStartupStatus.cohort_name == cohort_name)
    rows = query.order_by(models.InvestorStartupStatus.id.desc()).all()
    startups = {s.id: s.name for s in db.query(models.Startup).all()}
    investors = {i.id: f"{i.name} ({i.firm})" for i in db.query(models.Investor).all()}
    return [
        {
            "id": r.id,
            "activity_id": r.activity_id,
            "program_name": r.program_name,
            "cohort_name": r.cohort_name,
            "startup_id": r.startup_id,
            "startup_name": startups.get(r.startup_id, "Unknown"),
            "investor_id": r.investor_id,
            "investor_name": investors.get(r.investor_id, "Unknown"),
            "discussion_brief": r.discussion_brief,
            "status": r.status,
            "funding_requested": r.funding_requested or 0,
            "funding_committed": r.funding_committed or 0,
            "funding_date": r.funding_date or "",
            "outcome": r.outcome or "",
        }
        for r in rows
    ]


@router.post("/startup-statuses")
def create_startup_status(payload: schemas.InvestorStartupStatusCreate, db: Session = Depends(get_db)):
    item = models.InvestorStartupStatus(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/startup-statuses/{status_id}")
def update_startup_status(status_id: int, payload: schemas.InvestorStartupStatusUpdate, db: Session = Depends(get_db)):
    item = db.query(models.InvestorStartupStatus).filter(models.InvestorStartupStatus.id == status_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Investor status not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.get("/followups")
def list_followups(db: Session = Depends(get_db)):
    rows = db.query(models.InvestorFollowupSession).order_by(models.InvestorFollowupSession.id.desc()).all()
    startups = {s.id: s.name for s in db.query(models.Startup).all()}
    investors = {i.id: f"{i.name} ({i.firm})" for i in db.query(models.Investor).all()}
    statuses = db.query(models.InvestorStartupStatus).all()
    activities = db.query(models.InvestorConnectActivity).all()

    items = [
        {
            "id": r.id,
            "program_name": r.program_name,
            "cohort_name": r.cohort_name,
            "startup_id": r.startup_id,
            "startup_name": startups.get(r.startup_id, "Unknown"),
            "investor_id": r.investor_id,
            "investor_name": investors.get(r.investor_id, "Unknown"),
            "meetup_date": r.meetup_date,
            "topic": r.topic,
            "filled_by_startup": r.filled_by_startup,
            "filled_by_investor": r.filled_by_investor,
            "filled_by_incubator": r.filled_by_incubator,
            "action_plan_summary": r.action_plan_summary,
            "action_status": r.action_status,
            "investor_feedback": r.investor_feedback,
            "investor_rating": r.investor_rating,
            "startup_feedback": r.startup_feedback,
            "startup_rating": r.startup_rating,
            "discussion_notes": r.discussion_notes,
            "next_action": r.next_action,
            "follow_up_date": r.follow_up_date,
        }
        for r in rows
    ]

    stage_breakdown: dict[str, int] = {}
    for st in statuses:
        stage_breakdown[st.status] = stage_breakdown.get(st.status, 0) + 1

    total_f = len(rows)
    return {
        "followups": items,
        "statistics": {
            "total_pitchups": len(activities),
            "organized_pitchups": len([a for a in activities if a.pitchup_organized]),
            "total_followups": total_f,
            "due_diligence_count": len([s for s in statuses if s.status in ("Due Diligence", "Term Sheet")]),
            "avg_investor_rating": round(sum(r.investor_rating for r in rows) / max(1, total_f), 2),
            "avg_startup_rating": round(sum(r.startup_rating for r in rows) / max(1, total_f), 2),
            "funding_facilitated": round(sum((r.funding_committed or 0) for r in db.query(models.InvestorStartupStatus).filter(models.InvestorStartupStatus.status == "Funded").all()), 2),
            "stage_breakdown": [{"stage": k, "count": v} for k, v in stage_breakdown.items()],
        },
    }


@router.post("/followups")
def create_followup(payload: schemas.InvestorFollowupCreate, db: Session = Depends(get_db)):
    item = models.InvestorFollowupSession(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/followups/{followup_id}")
def update_followup(followup_id: int, payload: schemas.InvestorFollowupUpdate, db: Session = Depends(get_db)):
    item = db.query(models.InvestorFollowupSession).filter(models.InvestorFollowupSession.id == followup_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Followup session not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item
