from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.ai_engine import (
    analyze_feedback_risks,
    draft_ai_text,
    evaluate_startup_readiness,
    match_investors_and_market,
    recommend_mentor_pair,
    run_agentic_workflow,
    summarize_session_notes,
)
from app.database import get_db

router = APIRouter(prefix="/api/ai", tags=["AI, RAG & Agentic Workflows"])


@router.get("/config")
def get_ai_config(db: Session = Depends(get_db)):
    cfg = db.query(models.AIConfigSetting).first()
    if not cfg:
        return {"provider": "local_hybrid", "model_name": "smartdpi-hybrid-v2", "has_api_key": False, "endpoint_url": "http://127.0.0.1:11434"}
    return {
        "provider": cfg.provider,
        "model_name": cfg.model_name,
        "has_api_key": bool(cfg.api_key),
        "endpoint_url": cfg.endpoint_url,
    }


@router.put("/config")
def update_ai_config(payload: schemas.AIConfigUpdate, db: Session = Depends(get_db)):
    cfg = db.query(models.AIConfigSetting).first()
    if not cfg:
        cfg = models.AIConfigSetting()
        db.add(cfg)
    cfg.provider = payload.provider
    cfg.model_name = payload.model_name
    if payload.api_key is not None and payload.api_key != "":
        cfg.api_key = payload.api_key
    elif payload.provider == "local_hybrid":
        cfg.api_key = ""
    cfg.endpoint_url = payload.endpoint_url
    db.commit()
    db.refresh(cfg)
    return {
        "provider": cfg.provider,
        "model_name": cfg.model_name,
        "has_api_key": bool(cfg.api_key),
        "endpoint_url": cfg.endpoint_url,
    }


# 1. RAG Policy Knowledge Base
@router.get("/rag/documents")
def list_rag_documents(db: Session = Depends(get_db)):
    return db.query(models.PolicyDocument).order_by(models.PolicyDocument.id.desc()).all()


@router.post("/rag/documents")
def add_rag_document(payload: schemas.PolicyDocumentCreate, db: Session = Depends(get_db)):
    doc = models.PolicyDocument(**payload.model_dump())
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.delete("/rag/documents/{doc_id}")
def delete_rag_document(doc_id: int, db: Session = Depends(get_db)):
    doc = db.query(models.PolicyDocument).filter(models.PolicyDocument.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()
    return {"deleted": True}


# 2. Semantic Mentor Pair Recommendation
@router.get("/match-pair/{startup_id}")
def ai_match_pair(startup_id: int, db: Session = Depends(get_db)):
    return recommend_mentor_pair(db, startup_id)


# 3. AI Action Plan & Meeting Summarizer
@router.post("/summarize-session")
def ai_summarize_session(payload: schemas.AISessionSummarizeRequest, db: Session = Depends(get_db)):
    return summarize_session_notes(
        db=db,
        session_kind=payload.session_kind,
        topic=payload.topic,
        startup_name=payload.startup_name,
        counterparty_name=payload.counterparty_name,
        startup_notes=payload.startup_notes,
        counterparty_notes=payload.counterparty_notes,
    )


# 4. AI Pitch & Funding Readiness Scoring Engine
@router.post("/recalculate-readiness/{startup_id}")
def recalculate_readiness(startup_id: int, db: Session = Depends(get_db)):
    res = evaluate_startup_readiness(db, startup_id)
    if not res:
        raise HTTPException(status_code=404, detail="Startup not found")
    return res


# 5. AI Investor & Industrial Body Matchmaking
@router.get("/match-ecosystem/{startup_id}")
def match_ecosystem(startup_id: int, db: Session = Depends(get_db)):
    return match_investors_and_market(db, startup_id)


# 6. NLP Sentiment & Early-Risk Alerting
@router.get("/risk-alerts")
def risk_alerts(db: Session = Depends(get_db)):
    return analyze_feedback_risks(db)


# 7. AI EOI & Mentor Suggestion Drafting
@router.post("/draft-text")
def draft_text(payload: schemas.AIDraftRequest, db: Session = Depends(get_db)):
    return draft_ai_text(
        db=db,
        draft_type=payload.draft_type,
        startup_id=payload.startup_id,
        mentor_id=payload.mentor_id,
        target_type=payload.target_type,
        raw_notes=payload.raw_notes,
    )


# 8. Agentic AI Workflow Automation
@router.get("/agent-logs")
def get_agent_logs(db: Session = Depends(get_db)):
    return run_agentic_workflow(db, execute=False)


@router.post("/run-agent")
def execute_agent(db: Session = Depends(get_db)):
    return run_agentic_workflow(db, execute=True)
