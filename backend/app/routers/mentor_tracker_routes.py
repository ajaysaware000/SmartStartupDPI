from datetime import date as dt_date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.ai_engine import compute_mentor_startup_match
from app.database import get_db

router = APIRouter(prefix="/api/mentor-tracker", tags=["Mentor Connect & Tracker"])


@router.get("/activities")
def list_activities(program_name: str | None = None, cohort_name: str | None = None, db: Session = Depends(get_db)):
    query = db.query(models.MentorConnectActivity)
    if program_name:
        query = query.filter(models.MentorConnectActivity.program_name == program_name)
    if cohort_name:
        query = query.filter(models.MentorConnectActivity.cohort_name == cohort_name)
    return query.order_by(models.MentorConnectActivity.id.desc()).all()


@router.post("/activities")
def create_activity(payload: schemas.MentorConnectActivityCreate, db: Session = Depends(get_db)):
    item = models.MentorConnectActivity(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/activities/{activity_id}")
def update_activity(activity_id: int, payload: schemas.MentorConnectActivityUpdate, db: Session = Depends(get_db)):
    item = db.query(models.MentorConnectActivity).filter(models.MentorConnectActivity.id == activity_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Activity not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/activities/{activity_id}")
def delete_activity(activity_id: int, db: Session = Depends(get_db)):
    item = db.query(models.MentorConnectActivity).filter(models.MentorConnectActivity.id == activity_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Activity not found")
    db.delete(item)
    db.commit()
    return {"deleted": True}


@router.get("/startup-statuses")
def list_startup_statuses(program_name: str | None = None, cohort_name: str | None = None, db: Session = Depends(get_db)):
    query = db.query(models.MentorStartupStatus)
    if program_name:
        query = query.filter(models.MentorStartupStatus.program_name == program_name)
    if cohort_name:
        query = query.filter(models.MentorStartupStatus.cohort_name == cohort_name)
    rows = query.order_by(models.MentorStartupStatus.id.desc()).all()
    startups = {s.id: s.name for s in db.query(models.Startup).all()}
    mentors = {m.id: m.name for m in db.query(models.Mentor).all()}
    return [
        {
            "id": r.id,
            "activity_id": r.activity_id,
            "program_name": r.program_name,
            "cohort_name": r.cohort_name,
            "startup_id": r.startup_id,
            "startup_name": startups.get(r.startup_id, "Unknown"),
            "mentor_id": r.mentor_id,
            "mentor_name": mentors.get(r.mentor_id, "Unknown"),
            "discussion_brief": r.discussion_brief,
            "status": r.status,
        }
        for r in rows
    ]


@router.post("/startup-statuses")
def create_startup_status(payload: schemas.MentorStartupStatusCreate, db: Session = Depends(get_db)):
    item = models.MentorStartupStatus(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/startup-statuses/{status_id}")
def update_startup_status(status_id: int, payload: schemas.MentorStartupStatusUpdate, db: Session = Depends(get_db)):
    item = db.query(models.MentorStartupStatus).filter(models.MentorStartupStatus.id == status_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Status row not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.get("/requests")
def list_mentor_requests(db: Session = Depends(get_db)):
    startups = {s.id: s.name for s in db.query(models.Startup).all()}
    mentors = {m.id: m for m in db.query(models.Mentor).all()}
    rows = db.query(models.MentorConnectRequest).order_by(models.MentorConnectRequest.id.desc()).all()
    return [{
        "id": row.id,
        "startup_id": row.startup_id,
        "startup_name": startups.get(row.startup_id, "Unknown startup"),
        "mentor_id": row.mentor_id,
        "mentor_name": mentors[row.mentor_id].name if row.mentor_id in mentors else "Unknown mentor",
        "requested_topic": row.requested_topic,
        "preferred_date": row.preferred_date,
        "request_date": row.request_date,
        "status": row.status,
    } for row in rows]


@router.post("/requests")
def create_mentor_request(payload: schemas.MentorConnectRequestCreate, db: Session = Depends(get_db)):
    startup = db.query(models.Startup).filter(models.Startup.id == payload.startup_id).first()
    mentor = db.query(models.Mentor).filter(models.Mentor.id == payload.mentor_id).first()
    if not startup or not mentor:
        raise HTTPException(status_code=404, detail="Startup or mentor not found")
    request = models.MentorConnectRequest(
        **payload.model_dump(),
        request_date=dt_date.today().isoformat(),
        status="Pending",
    )
    db.add(request)
    db.add(models.Notification(
        target_role="mentor",
        target_entity_id=mentor.id,
        title=f"Mentorship request from {startup.name}",
        message=f"Topic: {payload.requested_topic}. Preferred date: {payload.preferred_date or 'Not specified'}.",
    ))
    db.commit()
    db.refresh(request)
    return request


@router.patch("/requests/{request_id}")
def update_mentor_request(request_id: int, payload: schemas.MentorConnectRequestUpdate, db: Session = Depends(get_db)):
    request = db.query(models.MentorConnectRequest).filter(models.MentorConnectRequest.id == request_id).first()
    if not request:
        raise HTTPException(status_code=404, detail="Mentorship request not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(request, key, value)
    db.commit()
    db.refresh(request)
    return request


@router.get("/allocations")
def get_allocations(program_name: str | None = None, cohort_name: str | None = None, db: Session = Depends(get_db)):
    query = db.query(models.MentorAllocation)
    if program_name:
        query = query.filter(models.MentorAllocation.program_name == program_name)
    if cohort_name:
        query = query.filter(models.MentorAllocation.cohort_name == cohort_name)
    allocs = query.order_by(models.MentorAllocation.id.desc()).all()

    startups_all = db.query(models.Startup).all()
    startups_map = {s.id: s for s in startups_all}
    mentors_map = {m.id: m for m in db.query(models.Mentor).all()}

    allocated_startup_ids = {a.startup_id for a in db.query(models.MentorAllocation).all()}
    unallocated_startups = [
        {
            "id": s.id,
            "name": s.name,
            "founder_name": s.founder_name,
            "sector": s.sector,
            "stage": s.stage,
            "program_name": s.program_name,
            "cohort_name": s.cohort_name,
            "readiness_score": s.readiness_score,
        }
        for s in startups_all
        if s.id not in allocated_startup_ids
        and (not program_name or s.program_name == program_name)
        and (not cohort_name or s.cohort_name == cohort_name)
    ]

    allocated_list = [
        {
            "id": a.id,
            "program_name": a.program_name,
            "cohort_name": a.cohort_name,
            "startup_id": a.startup_id,
            "startup_name": startups_map[a.startup_id].name if a.startup_id in startups_map else "Unknown",
            "startup_sector": startups_map[a.startup_id].sector if a.startup_id in startups_map else "",
            "mentor_id": a.mentor_id,
            "mentor_name": mentors_map[a.mentor_id].name if a.mentor_id in mentors_map else "Unknown",
            "mentor_expertise": mentors_map[a.mentor_id].expertise if a.mentor_id in mentors_map else "",
            "mentor_slot": a.mentor_slot,
            "ai_match_score": a.ai_match_score,
            "notes": a.notes,
            "allocated_date": a.allocated_date,
            "status": a.status,
            "mentorship_category": a.mentorship_category,
            "start_date": a.start_date,
            "end_date": a.end_date,
        }
        for a in allocs
    ]

    return {
        "allocated": allocated_list,
        "unallocated": unallocated_startups,
    }


@router.post("/allocations")
def create_allocation(payload: schemas.MentorAllocationCreate, db: Session = Depends(get_db)):
    startup = db.query(models.Startup).filter(models.Startup.id == payload.startup_id).first()
    mentor = db.query(models.Mentor).filter(models.Mentor.id == payload.mentor_id).first()
    if not startup or not mentor:
        raise HTTPException(status_code=404, detail="Startup or Mentor not found")

    match = compute_mentor_startup_match(startup, mentor)
    alloc = models.MentorAllocation(
        program_name=payload.program_name,
        cohort_name=payload.cohort_name,
        startup_id=payload.startup_id,
        mentor_id=payload.mentor_id,
        mentor_slot=payload.mentor_slot,
        ai_match_score=match["score"],
        notes=payload.notes,
        allocated_date=payload.allocated_date or dt_date.today().isoformat(),
        mentorship_category=payload.mentorship_category,
        start_date=payload.start_date or payload.allocated_date or dt_date.today().isoformat(),
        end_date=payload.end_date,
        status="Active",
    )
    db.add(alloc)
    db.add(
        models.Notification(
            target_role="mentor",
            target_entity_id=mentor.id,
            title=f"New Startup Allocated: {startup.name}",
            message=f"Assigned as {payload.mentor_slot} for {startup.name} ({payload.program_name} / {payload.cohort_name}).",
        )
    )
    db.add(
        models.Notification(
            target_role="startup",
            target_entity_id=startup.id,
            title=f"Mentor Allocated ({payload.mentor_slot}): {mentor.name}",
            message=f"{mentor.name} ({mentor.expertise}) has been allocated to your startup.",
        )
    )
    db.commit()
    db.refresh(alloc)
    return alloc


@router.delete("/allocations/{allocation_id}")
def delete_allocation(allocation_id: int, db: Session = Depends(get_db)):
    item = db.query(models.MentorAllocation).filter(models.MentorAllocation.id == allocation_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Allocation not found")
    db.delete(item)
    db.commit()
    return {"deleted": True}


@router.get("/regular-sessions")
def list_regular_sessions(db: Session = Depends(get_db)):
    rows = db.query(models.RegularMentorshipSession).order_by(models.RegularMentorshipSession.id.desc()).all()
    startups = {s.id: s.name for s in db.query(models.Startup).all()}
    mentors = {m.id: m.name for m in db.query(models.Mentor).all()}

    items = [
        {
            "id": r.id,
            "program_name": r.program_name,
            "cohort_name": r.cohort_name,
            "startup_id": r.startup_id,
            "startup_name": startups.get(r.startup_id, "Unknown"),
            "mentor_id": r.mentor_id,
            "mentor_name": mentors.get(r.mentor_id, "Unknown"),
            "session_date": r.session_date,
            "topic": r.topic,
            "filled_by_startup": r.filled_by_startup,
            "filled_by_mentor": r.filled_by_mentor,
            "filled_by_incubator": r.filled_by_incubator,
            "action_plan_summary": r.action_plan_summary,
            "action_status": r.action_status,
            "startup_rating": r.startup_rating,
            "mentor_rating": r.mentor_rating,
            "feedback_notes": r.feedback_notes,
            "attendance": r.attendance,
            "follow_up_date": r.follow_up_date,
            "success_notes": r.success_notes,
        }
        for r in rows
    ]

    total = len(rows)
    completed = len([r for r in rows if r.action_status == "Completed"])
    active_mentors = len({r.mentor_id for r in rows})
    avg_startup_rating = round(sum(r.startup_rating for r in rows) / max(1, total), 2)
    avg_mentor_rating = round(sum(r.mentor_rating for r in rows) / max(1, total), 2)

    mentor_counts: dict[str, int] = {}
    for r in rows:
        m_name = mentors.get(r.mentor_id, "Unknown")
        mentor_counts[m_name] = mentor_counts.get(m_name, 0) + 1

    return {
        "sessions": items,
        "statistics": {
            "total_sessions": total,
            "completed_action_plans": completed,
            "active_regular_mentors": active_mentors,
            "avg_startup_rating": avg_startup_rating,
            "avg_mentor_rating": avg_mentor_rating,
            "sessions_by_mentor": [{"mentor": k, "sessions": v} for k, v in mentor_counts.items()],
        },
    }


@router.post("/regular-sessions")
def create_regular_session(payload: schemas.RegularMentorshipCreate, db: Session = Depends(get_db)):
    item = models.RegularMentorshipSession(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/regular-sessions/{session_id}")
def update_regular_session(session_id: int, payload: schemas.RegularMentorshipUpdate, db: Session = Depends(get_db)):
    item = db.query(models.RegularMentorshipSession).filter(models.RegularMentorshipSession.id == session_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Session not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item
