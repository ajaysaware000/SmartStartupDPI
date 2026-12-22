from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, SessionLocal, engine
from app.routers import (
    core_routes,
    investor_tracker_routes,
    mentor_tracker_routes,
    portal_routes,
)
from app.seed import seed_ai_defaults, seed_database

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Smart Startup Mission (SmartStartupDPI)",
    description="AI-Enabled State Startup & Incubator Digital Public Infrastructure",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    db = SessionLocal()
    try:
        seed_database(db)
        seed_ai_defaults(db)
    finally:
        db.close()


@app.get("/")
def root():
    return {
        "platform": "Smart Startup Mission (SmartStartupDPI)",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health")
def health_check():
    return {
        "platform": "Smart Startup Mission (SmartStartupDPI)",
        "status": "Healthy",
        "database": "Connected",
    }


app.include_router(core_routes.router)
app.include_router(mentor_tracker_routes.router)
app.include_router(investor_tracker_routes.router)
app.include_router(portal_routes.router)