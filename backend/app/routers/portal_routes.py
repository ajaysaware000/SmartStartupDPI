from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.ai_engine import compute_mentor_startup_match
from app.database import get_db

router = APIRouter(prefix="/api/portals", tags=["Market Connect, Startup & Mentor Portals"])


# ---------------- MARKET CONNECT: INDUSTRIAL BODIES / ASSOCIATIONS ----------------
@router.get("/industrial-bodies")
def list_industrial_bodies(db: Session = Depends(get_db)):
    return db.query(models.IndustrialBody).order_by(models.IndustrialBody.id.desc()).all()


@router.post("/industrial-bodies")
def create_industrial_body(payload: schemas.IndustrialBodyCreate, db: Session = Depends(get_db)):
    item = models.IndustrialBody(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/industrial-bodies/{body_id}")
def delete_industrial_body(body_id: int, db: Session = Depends(get_db)):
    item = db.query(models.IndustrialBody).filter(models.IndustrialBody.id == body_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Industrial body not found")
    db.delete(item)
    db.commit()
    return {"deleted": True}


# ---------------- STARTUP LOGIN -> STARTUP DASHBOARD -> MENTOR CONNECT ----------------
@router.get("/startup/{startup_id}/dashboard")
def startup_dashboard(startup_id: int, db: Session = Depends(get_db)):
    startup = db.query(models.Startup).filter(models.Startup.id == startup_id).first()
    if not startup:
        raise HTTPException(status_code=404, detail="Startup not found")

    mentors = db.query(models.Mentor).all()
    mentors_map = {m.id: m for m in mentors}

    # Mentor Directory enriched with AI match scores
    mentor_directory = []
    for m in mentors:
        match = compute_mentor_startup_match(startup, m)
        mentor_directory.append({
            "id": m.id,
            "name": m.name,
            "email": m.email,
            "title": m.title,
            "organization": m.organization,
            "expertise": m.expertise,
            "areas_of_interest": m.areas_of_interest,
            "experience_years": m.experience_years,
            "bio": m.bio,
            "linkedin_url": m.linkedin_url,
            "availability": m.availability,
            "rating": m.rating,
            "ai_match_score": match["score"],
            "ai_match_reason": match["reason"],
        })
    mentor_directory.sort(key=lambda x: x["ai_match_score"], reverse=True)

    # EOIs submitted by this startup
    eois = db.query(models.StartupMentorEOI).filter(models.StartupMentorEOI.startup_id == startup_id).order_by(models.StartupMentorEOI.id.desc()).all()
    eoi_list = [
        {
            "id": e.id,
            "startup_id": e.startup_id,
            "mentor_id": e.mentor_id,
            "mentor_name": mentors_map[e.mentor_id].name if e.mentor_id in mentors_map else "Unknown",
            "mentor_expertise": mentors_map[e.mentor_id].expertise if e.mentor_id in mentors_map else "",
            "preferred_topic": e.preferred_topic,
            "eoi_message": e.eoi_message,
            "initial_connect_organized": e.initial_connect_organized,
            "initial_connect_date": e.initial_connect_date,
            "meeting_link": e.meeting_link,
            "startup_views": e.startup_views,
            "eoi_status": e.eoi_status,
        }
        for e in eois
    ]

    # Allocated Mentors (Mentor 1, Mentor 2, etc.)
    allocs = db.query(models.MentorAllocation).filter(models.MentorAllocation.startup_id == startup_id).all()
    allocated_mentors = [
        {
            "allocation_id": a.id,
            "mentor_slot": a.mentor_slot,
            "ai_match_score": a.ai_match_score,
            "notes": a.notes,
            "allocated_date": a.allocated_date,
            "mentor": {
                "id": mentors_map[a.mentor_id].id,
                "name": mentors_map[a.mentor_id].name,
                "title": mentors_map[a.mentor_id].title,
                "organization": mentors_map[a.mentor_id].organization,
                "expertise": mentors_map[a.mentor_id].expertise,
                "availability": mentors_map[a.mentor_id].availability,
                "email": mentors_map[a.mentor_id].email,
            } if a.mentor_id in mentors_map else None,
        }
        for a in allocs
    ]

    # Meeting Schedules / Appointments
    appointments = db.query(models.MentorAppointment).filter(models.MentorAppointment.startup_id == startup_id).order_by(models.MentorAppointment.appointment_date.asc()).all()
    appointment_list = [
        {
            "id": ap.id,
            "mentor_id": ap.mentor_id,
            "mentor_name": mentors_map[ap.mentor_id].name if ap.mentor_id in mentors_map else "Unknown",
            "title": ap.title,
            "appointment_date": ap.appointment_date,
            "appointment_time": ap.appointment_time,
            "meeting_link": ap.meeting_link,
            "agenda": ap.agenda,
            "status": ap.status,
            "created_by_role": ap.created_by_role,
        }
        for ap in appointments
    ]

    # Suggestions from Mentors (target_type == "About Startup" for this startup)
    suggestions = db.query(models.MentorFeedbackSuggestion).filter(
        models.MentorFeedbackSuggestion.startup_id == startup_id,
        models.MentorFeedbackSuggestion.target_type == "About Startup",
    ).order_by(models.MentorFeedbackSuggestion.id.desc()).all()
    suggestion_list = [
        {
            "id": sg.id,
            "mentor_id": sg.mentor_id,
            "mentor_name": mentors_map[sg.mentor_id].name if sg.mentor_id in mentors_map else "Unknown",
            "category": sg.category,
            "message": sg.message,
            "created_at": sg.created_at.isoformat() if sg.created_at else "",
        }
        for sg in suggestions
    ]

    notifications = db.query(models.Notification).filter(
        models.Notification.target_role == "startup",
        models.Notification.target_entity_id == startup_id,
    ).order_by(models.Notification.id.desc()).all()

    return {
        "startup": startup,
        "mentor_directory": mentor_directory,
        "eois": eoi_list,
        "allocated_mentors": allocated_mentors,
        "appointments": appointment_list,
        "suggestions_from_mentors": suggestion_list,
        "notifications": notifications,
    }


@router.patch("/startup/{startup_id}/profile")
def update_startup_profile(startup_id: int, payload: schemas.StartupProfileUpdate, db: Session = Depends(get_db)):
    startup = db.query(models.Startup).filter(models.Startup.id == startup_id).first()
    if not startup:
        raise HTTPException(status_code=404, detail="Startup not found")
    data = payload.data
    field_map = {"startup_name": "name", "founder_name": "founder_name", "email": "email",
                 "sector": "sector", "stage": "stage", "city": "district", "incubator_name": "incubator_name",
                 "description": "problem_statement", "funding_required": "ask_amount", "status": "status"}
    for form_key, model_key in field_map.items():
        if form_key in data:
            setattr(startup, model_key, data[form_key])
    entry = db.query(models.StartupWorkspaceRecord).filter(
        models.StartupWorkspaceRecord.startup_id == startup_id,
        models.StartupWorkspaceRecord.kind == "profile",
    ).first()
    if not entry:
        entry = models.StartupWorkspaceRecord(startup_id=startup_id, kind="profile", title=startup.name, data=data, status=startup.status)
        db.add(entry)
    else:
        entry.title = startup.name
        entry.data = data
        entry.status = startup.status
    db.commit()
    db.refresh(startup)
    return {"startup": startup, "profile_details": entry.data}


@router.get("/startup/{startup_id}/workspace/{kind}")
def list_startup_workspace_records(startup_id: int, kind: str, db: Session = Depends(get_db)):
    if not db.query(models.Startup).filter(models.Startup.id == startup_id).first():
        raise HTTPException(status_code=404, detail="Startup not found")
    return db.query(models.StartupWorkspaceRecord).filter(
        models.StartupWorkspaceRecord.startup_id == startup_id,
        models.StartupWorkspaceRecord.kind == kind,
    ).order_by(models.StartupWorkspaceRecord.updated_at.desc()).all()


@router.post("/startup/{startup_id}/workspace/{kind}")
def create_startup_workspace_record(startup_id: int, kind: str, payload: schemas.StartupWorkspaceRecordPayload, db: Session = Depends(get_db)):
    if not db.query(models.Startup).filter(models.Startup.id == startup_id).first():
        raise HTTPException(status_code=404, detail="Startup not found")
    item = models.StartupWorkspaceRecord(startup_id=startup_id, kind=kind, title=payload.title.strip(), status=payload.status, data=payload.data)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/startup/{startup_id}/workspace-records/{record_id}")
def update_startup_workspace_record(startup_id: int, record_id: int, payload: schemas.StartupWorkspaceRecordPayload, db: Session = Depends(get_db)):
    item = db.query(models.StartupWorkspaceRecord).filter(
        models.StartupWorkspaceRecord.id == record_id,
        models.StartupWorkspaceRecord.startup_id == startup_id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Startup workspace record not found")
    item.title, item.status, item.data = payload.title.strip(), payload.status, payload.data
    db.commit()
    db.refresh(item)
    return item


@router.delete("/startup/{startup_id}/workspace-records/{record_id}")
def delete_startup_workspace_record(startup_id: int, record_id: int, db: Session = Depends(get_db)):
    item = db.query(models.StartupWorkspaceRecord).filter(
        models.StartupWorkspaceRecord.id == record_id,
        models.StartupWorkspaceRecord.startup_id == startup_id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Startup workspace record not found")
    db.delete(item)
    db.commit()
    return {"deleted": True}


@router.post("/startup/eoi")
def submit_eoi(payload: schemas.StartupMentorEOICreate, db: Session = Depends(get_db)):
    startup = db.query(models.Startup).filter(models.Startup.id == payload.startup_id).first()
    mentor = db.query(models.Mentor).filter(models.Mentor.id == payload.mentor_id).first()
    if not startup or not mentor:
        raise HTTPException(status_code=404, detail="Startup or Mentor not found")

    eoi = models.StartupMentorEOI(**payload.model_dump())
    db.add(eoi)
    db.add(
        models.Notification(
            target_role="mentor",
            target_entity_id=mentor.id,
            title=f"New EOI from {startup.name}",
            message=f"Topic: {payload.preferred_topic or 'Mentorship Request'}. {payload.eoi_message}",
        )
    )
    db.commit()
    db.refresh(eoi)
    return eoi


@router.patch("/startup/eoi/{eoi_id}")
def update_eoi(eoi_id: int, payload: schemas.StartupMentorEOIUpdate, db: Session = Depends(get_db)):
    eoi = db.query(models.StartupMentorEOI).filter(models.StartupMentorEOI.id == eoi_id).first()
    if not eoi:
        raise HTTPException(status_code=404, detail="EOI not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(eoi, k, v)
    db.commit()
    db.refresh(eoi)
    return eoi


# ---------------- MENTOR LOGIN -> DASHBOARD BOARD ----------------
@router.get("/mentor/{mentor_id}/dashboard")
def mentor_dashboard(mentor_id: int, db: Session = Depends(get_db)):
    mentor = db.query(models.Mentor).filter(models.Mentor.id == mentor_id).first()
    if not mentor:
        raise HTTPException(status_code=404, detail="Mentor not found")

    startups_map = {s.id: s for s in db.query(models.Startup).all()}

    allocs = db.query(models.MentorAllocation).filter(models.MentorAllocation.mentor_id == mentor_id).all()
    mentoring_list = [
        {
            "allocation_id": a.id,
            "mentor_slot": a.mentor_slot,
            "program_name": a.program_name,
            "cohort_name": a.cohort_name,
            "ai_match_score": a.ai_match_score,
            "notes": a.notes,
            "status": a.status,
            "allocated_date": a.allocated_date,
            "startup": startups_map[a.startup_id] if a.startup_id in startups_map else None,
        }
        for a in allocs
    ]

    eoi_requests = db.query(models.StartupMentorEOI).filter(models.StartupMentorEOI.mentor_id == mentor_id).order_by(models.StartupMentorEOI.id.desc()).all()
    eoi_list = [
        {
            "id": e.id,
            "startup_id": e.startup_id,
            "startup_name": startups_map[e.startup_id].name if e.startup_id in startups_map else "Unknown",
            "startup_sector": startups_map[e.startup_id].sector if e.startup_id in startups_map else "",
            "preferred_topic": e.preferred_topic,
            "eoi_message": e.eoi_message,
            "initial_connect_organized": e.initial_connect_organized,
            "initial_connect_date": e.initial_connect_date,
            "eoi_status": e.eoi_status,
        }
        for e in eoi_requests
    ]

    appointments = db.query(models.MentorAppointment).filter(models.MentorAppointment.mentor_id == mentor_id).order_by(models.MentorAppointment.appointment_date.asc()).all()
    schedule_list = [
        {
            "id": ap.id,
            "startup_id": ap.startup_id,
            "startup_name": startups_map[ap.startup_id].name if ap.startup_id in startups_map else "Unknown",
            "title": ap.title,
            "appointment_date": ap.appointment_date,
            "appointment_time": ap.appointment_time,
            "meeting_link": ap.meeting_link,
            "agenda": ap.agenda,
            "status": ap.status,
            "created_by_role": ap.created_by_role,
        }
        for ap in appointments
    ]

    notifications = db.query(models.Notification).filter(
        models.Notification.target_role == "mentor",
        models.Notification.target_entity_id == mentor_id,
    ).order_by(models.Notification.id.desc()).all()

    feedback_items = db.query(models.MentorFeedbackSuggestion).filter(
        models.MentorFeedbackSuggestion.mentor_id == mentor_id
    ).order_by(models.MentorFeedbackSuggestion.id.desc()).all()

    feedback_list = [
        {
            "id": fb.id,
            "target_type": fb.target_type,
            "startup_id": fb.startup_id,
            "startup_name": startups_map[fb.startup_id].name if fb.startup_id and fb.startup_id in startups_map else None,
            "category": fb.category,
            "message": fb.message,
            "created_at": fb.created_at.isoformat() if fb.created_at else "",
        }
        for fb in feedback_items
    ]

    mentor_sessions = db.query(models.RegularMentorshipSession).filter(
        models.RegularMentorshipSession.mentor_id == mentor_id
    ).order_by(models.RegularMentorshipSession.session_date.desc()).all()
    ratings = [s.startup_rating for s in mentor_sessions if s.startup_rating is not None]
    performance_report = {
        "assigned_startups": len({a.startup_id for a in allocs if a.status == "Active"}),
        "total_sessions": len(mentor_sessions),
        "completed_sessions": sum(1 for s in mentor_sessions if s.action_status == "Completed"),
        "average_startup_rating": round(sum(ratings) / len(ratings), 2) if ratings else None,
        "sessions": [
            {"id": s.id,
             "startup_name": startups_map[s.startup_id].name if s.startup_id in startups_map else "Startup",
             "date": s.session_date, "topic": s.topic, "status": s.action_status,
             "startup_rating": s.startup_rating, "mentor_rating": s.mentor_rating,
             "feedback": s.feedback_notes}
            for s in mentor_sessions
        ],
        "success_stories": [
            {"startup_name": startups_map[s.startup_id].name if s.startup_id in startups_map else "Startup",
             "topic": s.topic, "rating": s.startup_rating, "story": s.feedback_notes}
            for s in mentor_sessions if s.startup_rating and s.startup_rating >= 4 and s.feedback_notes
        ],
    }

    return {
        "mentor": mentor,
        "mentoring_list": mentoring_list,
        "eoi_requests": eoi_list,
        "schedule": schedule_list,
        "notifications": notifications,
        "feedback_suggestions": feedback_list,
        "performance_report": performance_report,
        "all_startups": list(startups_map.values()),
    }


@router.patch("/mentor/{mentor_id}/profile")
def update_mentor_profile(mentor_id: int, payload: schemas.MentorProfileUpdate, db: Session = Depends(get_db)):
    mentor = db.query(models.Mentor).filter(models.Mentor.id == mentor_id).first()
    if not mentor:
        raise HTTPException(status_code=404, detail="Mentor not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(mentor, k, v)
    db.commit()
    db.refresh(mentor)
    return mentor


@router.patch("/mentor/{mentor_id}/portfolio/{allocation_id}")
def update_mentor_portfolio(mentor_id: int, allocation_id: int, payload: schemas.MentorPortfolioUpdate, db: Session = Depends(get_db)):
    allocation = db.query(models.MentorAllocation).filter(
        models.MentorAllocation.id == allocation_id,
        models.MentorAllocation.mentor_id == mentor_id,
    ).first()
    if not allocation:
        raise HTTPException(status_code=404, detail="Portfolio assignment not found for this mentor")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(allocation, key, value)
    db.commit()
    db.refresh(allocation)
    return allocation


@router.post("/appointments")
def create_appointment(payload: schemas.MentorAppointmentCreate, db: Session = Depends(get_db)):
    startup = db.query(models.Startup).filter(models.Startup.id == payload.startup_id).first()
    mentor = db.query(models.Mentor).filter(models.Mentor.id == payload.mentor_id).first()
    if not startup or not mentor:
        raise HTTPException(status_code=404, detail="Startup or Mentor not found")

    ap = models.MentorAppointment(**payload.model_dump())
    db.add(ap)

    if payload.created_by_role == "startup":
        db.add(
            models.Notification(
                target_role="mentor",
                target_entity_id=mentor.id,
                title=f"Meeting Scheduled by {startup.name}",
                message=f"{payload.title} on {payload.appointment_date} at {payload.appointment_time}.",
            )
        )
    else:
        db.add(
            models.Notification(
                target_role="startup",
                target_entity_id=startup.id,
                title=f"Appointment Scheduled by {mentor.name}",
                message=f"{payload.title} on {payload.appointment_date} at {payload.appointment_time}.",
            )
        )

    db.commit()
    db.refresh(ap)
    return ap


@router.patch("/appointments/{appointment_id}")
def update_appointment(appointment_id: int, payload: schemas.MentorAppointmentUpdate, db: Session = Depends(get_db)):
    ap = db.query(models.MentorAppointment).filter(models.MentorAppointment.id == appointment_id).first()
    if not ap:
        raise HTTPException(status_code=404, detail="Appointment not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(ap, k, v)
    db.commit()
    db.refresh(ap)
    return ap


@router.post("/mentor/feedback")
def create_mentor_feedback(payload: schemas.MentorFeedbackCreate, db: Session = Depends(get_db)):
    mentor = db.query(models.Mentor).filter(models.Mentor.id == payload.mentor_id).first()
    if not mentor:
        raise HTTPException(status_code=404, detail="Mentor not found")

    item = models.MentorFeedbackSuggestion(**payload.model_dump())
    db.add(item)

    if payload.target_type == "About Startup" and payload.startup_id:
        db.add(
            models.Notification(
                target_role="startup",
                target_entity_id=payload.startup_id,
                title=f"New Suggestion from {mentor.name}",
                message=payload.message,
            )
        )

    db.commit()
    db.refresh(item)
    return item


@router.patch("/notifications/{notification_id}/read")
def mark_notification_read(notification_id: int, db: Session = Depends(get_db)):
    notif = db.query(models.Notification).filter(models.Notification.id == notification_id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    return {"is_read": True}
