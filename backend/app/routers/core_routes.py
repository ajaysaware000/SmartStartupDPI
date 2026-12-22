import base64
import hashlib
import hmac
import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.ai_engine import compute_mentor_startup_match, generate_ai_assistant_reply
from app.database import get_db

router = APIRouter(prefix="/api", tags=["Core & AI"])


def _hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    rounds = 310_000
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, rounds)
    return "pbkdf2_sha256${}${}${}".format(
        rounds,
        base64.urlsafe_b64encode(salt).decode("ascii"),
        base64.urlsafe_b64encode(digest).decode("ascii"),
    )


def _verify_password(password: str, stored: str) -> bool:
    if not stored.startswith("pbkdf2_sha256$"):
        # Existing demo accounts use plain text; accept them so they keep working.
        return hmac.compare_digest(stored, password)
    try:
        _, rounds, salt_text, digest_text = stored.split("$", 3)
        salt = base64.urlsafe_b64decode(salt_text.encode("ascii"))
        expected = base64.urlsafe_b64decode(digest_text.encode("ascii"))
        actual = hashlib.pbkdf2_hmac(
            "sha256", password.encode("utf-8"), salt, int(rounds)
        )
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


@router.post("/auth/login")
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    query = db.query(models.UserAccount).filter(models.UserAccount.email == payload.email.strip().lower())
    query = query.filter(models.UserAccount.role == payload.role)
    user = query.first()
    if not user or not _verify_password(payload.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email, password, or role")

    # Upgrade an existing demo password to a salted hash after successful login.
    if not user.password.startswith("pbkdf2_sha256$"):
        user.password = _hash_password(payload.password)
        db.commit()

    display_name = user.display_name
    if user.role == "mentor" and user.linked_mentor_id:
        mentor = db.query(models.Mentor).filter(models.Mentor.id == user.linked_mentor_id).first()
        if mentor:
            display_name = f"{mentor.organization or 'Mentor'} ({mentor.name})"

    return {
        "id": user.id,
        "email": user.email,
        "role": user.role,
        "display_name": display_name,
        "linked_startup_id": user.linked_startup_id,
        "linked_mentor_id": user.linked_mentor_id,
    }


@router.post("/auth/register", status_code=201)
def register_account(payload: schemas.RegisterRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    full_name = payload.founder_name.strip()
    existing_user = (
        db.query(models.UserAccount)
        .filter(models.UserAccount.email == email, models.UserAccount.role == payload.role)
        .first()
    )
    if existing_user:
        raise HTTPException(status_code=409, detail="This email already has an account for the selected role")

    linked_startup_id = None
    linked_mentor_id = None
    if len(full_name) < 2:
        raise HTTPException(status_code=422, detail="Enter your name")

    if payload.role == "startup":
        if not payload.startup_name.strip() or not payload.sector.strip() or not payload.stage.strip():
            raise HTTPException(status_code=422, detail="Startup name, sector, and stage are required")
        existing = db.query(models.Startup).filter(models.Startup.email == email).first()
        if existing:
            raise HTTPException(status_code=409, detail="A startup with this email already exists")
        startup = models.Startup(
            name=payload.startup_name.strip(),
            founder_name=full_name,
            email=email,
            sector=payload.sector.strip(),
            stage=payload.stage.strip(),
            program_name="Self-Registered",
            cohort_name="Pending Review",
            status="Pending Review",
        )
        db.add(startup)
        db.flush()
        linked_startup_id = startup.id
        display_name = f"{payload.startup_name.strip()} ({full_name})"
    elif payload.role == "mentor":
        if not payload.expertise.strip():
            raise HTTPException(status_code=422, detail="Mentor expertise is required")
        existing = db.query(models.Mentor).filter(models.Mentor.email == email).first()
        if existing:
            raise HTTPException(status_code=409, detail="A mentor with this email already exists")
        mentor = models.Mentor(
            name=full_name,
            email=email,
            expertise=payload.expertise.strip(),
            organization=payload.organization.strip() or "Independent Mentor",
        )
        db.add(mentor)
        db.flush()
        linked_mentor_id = mentor.id
        display_name = f"{payload.organization.strip() or 'Mentor'} ({full_name})"
    else:
        display_name = f"{payload.organization.strip() or 'Incubator'} ({full_name})"

    user = models.UserAccount(
        email=email,
        password=_hash_password(payload.password),
        role=payload.role,
        display_name=display_name,
        linked_startup_id=linked_startup_id,
        linked_mentor_id=linked_mentor_id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "id": user.id,
        "email": user.email,
        "role": user.role,
        "display_name": user.display_name,
        "linked_startup_id": user.linked_startup_id,
        "linked_mentor_id": user.linked_mentor_id,
    }


@router.get("/cohorts")
def list_cohorts(db: Session = Depends(get_db)):
    return db.query(models.ProgramCohort).all()


@router.get("/startups")
def list_startups(db: Session = Depends(get_db)):
    return db.query(models.Startup).all()


@router.get("/mentors")
def list_mentors(db: Session = Depends(get_db)):
    return db.query(models.Mentor).all()


@router.patch("/mentors/{mentor_id}")
def update_mentor_directory(mentor_id: int, payload: schemas.MentorDirectoryUpdate, db: Session = Depends(get_db)):
    mentor = db.query(models.Mentor).filter(models.Mentor.id == mentor_id).first()
    if not mentor:
        raise HTTPException(status_code=404, detail="Mentor not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(mentor, key, value)
    db.commit()
    db.refresh(mentor)
    return mentor


@router.get("/investors")
def list_investors(db: Session = Depends(get_db)):
    return db.query(models.Investor).all()


@router.patch("/investors/{investor_id}")
def update_investor_directory(investor_id: int, payload: schemas.InvestorDirectoryUpdate, db: Session = Depends(get_db)):
    investor = db.query(models.Investor).filter(models.Investor.id == investor_id).first()
    if not investor:
        raise HTTPException(status_code=404, detail="Investor not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(investor, key, value)
    db.commit()
    db.refresh(investor)
    return investor


@router.get("/ai/match-mentors/{startup_id}")
def ai_match_mentors(startup_id: int, db: Session = Depends(get_db)):
    startup = db.query(models.Startup).filter(models.Startup.id == startup_id).first()
    if not startup:
        raise HTTPException(status_code=404, detail="Startup not found")
    mentors = db.query(models.Mentor).all()
    matches = [compute_mentor_startup_match(startup, mentor) for mentor in mentors]
    matches.sort(key=lambda item: item["score"], reverse=True)
    return {"startup": startup.name, "matches": matches}


@router.post("/ai/assistant")
def ai_assistant(payload: schemas.AIAssistantQuery, db: Session = Depends(get_db)):
    return generate_ai_assistant_reply(
        db=db,
        prompt=payload.prompt,
        role=payload.role,
        startup_id=payload.startup_id,
        mentor_id=payload.mentor_id,
        language=payload.language,
    )


@router.get("/overview")
def platform_overview(db: Session = Depends(get_db)):
    startups = db.query(models.Startup).all()
    mentors = db.query(models.Mentor).all()
    investors = db.query(models.Investor).all()
    allocations = db.query(models.MentorAllocation).all()
    allocated_ids = {a.startup_id for a in allocations}
    mentor_sessions = db.query(models.RegularMentorshipSession).all()
    investor_statuses = db.query(models.InvestorStartupStatus).all()
    industrial_bodies = db.query(models.IndustrialBody).all()
    eois = db.query(models.StartupMentorEOI).all()

    return {
        "total_startups": len(startups),
        "total_mentors": len(mentors),
        "total_investors": len(investors),
        "allocated_startups": len(allocated_ids),
        "unallocated_startups": len([s for s in startups if s.id not in allocated_ids]),
        "mentorship_sessions": len(mentor_sessions),
        "investor_engagements": len(investor_statuses),
        "industrial_partners": len(industrial_bodies),
        "open_eois": len([e for e in eois if e.eoi_status in ("Submitted", "Shortlisted")]),
        "avg_readiness": round(sum(s.readiness_score for s in startups) / max(1, len(startups))),
    }
