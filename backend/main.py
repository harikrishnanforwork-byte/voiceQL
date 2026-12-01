"""
Voice-to-SQL Analytics Engine — FastAPI Application Entry Point
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.api import router
from app.database import init_db

app = FastAPI(
    title="Voice-to-SQL Analytics Engine",
    description="AI-powered voice-based database query system with read-only guardrails and query explainer.",
    version="1.0.0",
)

# Allow React frontend (localhost:3000) to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(router, prefix="/api")


@app.on_event("startup")
def startup_event():
    """Initialize database on startup."""
    init_db()
    print("[App] Voice-to-SQL Analytics Engine started.")


@app.get("/")
def root():
    return {"message": "Voice-to-SQL Analytics Engine is running. Visit /docs for API reference."}
