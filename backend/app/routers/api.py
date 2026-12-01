"""
API Routers for the Voice-to-SQL Analytics Engine.
"""

from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional

from app.services.speech_service import transcribe_audio
from app.services.sql_generator import generate_sql
from app.services.sql_validator import validate_sql, SQLValidationError, get_validation_report
from app.services.query_explainer import explain_sql
from app.database import get_db_connection, get_schema

router = APIRouter()


# ─────────────────────────── Models ────────────────────────────

class TextQueryRequest(BaseModel):
    question: str
    gemini_api_key: Optional[str] = None


class SQLRunRequest(BaseModel):
    sql: str


# ───────────────────────── Endpoints ───────────────────────────

@router.get("/schema")
def get_db_schema():
    """Return the current database schema."""
    return {"schema": get_schema()}


@router.post("/transcribe")
async def transcribe_endpoint(audio: UploadFile = File(...)):
    """Accept an audio file and return the transcribed text."""
    audio_bytes = await audio.read()
    content_type = audio.content_type or "audio/wav"
    try:
        text = transcribe_audio(audio_bytes, content_type)
        if not text:
            raise HTTPException(status_code=422, detail="Could not understand audio. Please speak clearly.")
        return {"transcription": text}
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.post("/query")
def full_query_pipeline(req: TextQueryRequest):
    """
    Full pipeline: natural language question → SQL → validate → execute → explain.
    Returns results, SQL, explanation, validation status.
    """
    import os
    if req.gemini_api_key:
        os.environ["GEMINI_API_KEY"] = req.gemini_api_key

    # Step 1: Generate SQL
    try:
        raw_sql = generate_sql(req.question)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"SQL generation failed: {e}")

    # Step 2: Validate SQL
    validation = get_validation_report(raw_sql)
    if not validation["valid"]:
        return JSONResponse(
            status_code=400,
            content={
                "error": validation["error"],
                "generated_sql": raw_sql,
                "valid": False,
            },
        )

    clean_sql = validation["query"]

    # Step 3: Execute
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(clean_sql)
        rows = cursor.fetchall()
        columns = [desc[0] for desc in cursor.description] if cursor.description else []
        data = [dict(zip(columns, row)) for row in rows]
        conn.close()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Query execution error: {e}")

    # Step 4: Explain
    explanation = explain_sql(clean_sql, req.question)

    return {
        "question": req.question,
        "generated_sql": clean_sql,
        "valid": True,
        "explanation": explanation,
        "columns": columns,
        "rows": data,
        "row_count": len(data),
    }


@router.post("/validate-sql")
def validate_sql_endpoint(req: SQLRunRequest):
    """Validate a raw SQL query and return report."""
    report = get_validation_report(req.sql)
    return report


@router.post("/run-sql")
def run_raw_sql(req: SQLRunRequest):
    """
    Run a user-provided SQL query (after validation).
    Use this for the manual SQL editor.
    """
    validation = get_validation_report(req.sql)
    if not validation["valid"]:
        raise HTTPException(status_code=400, detail=validation["error"])

    clean_sql = validation["query"]
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(clean_sql)
        rows = cursor.fetchall()
        columns = [desc[0] for desc in cursor.description] if cursor.description else []
        data = [dict(zip(columns, row)) for row in rows]
        conn.close()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Execution error: {e}")

    explanation = explain_sql(clean_sql)
    return {
        "generated_sql": clean_sql,
        "valid": True,
        "explanation": explanation,
        "columns": columns,
        "rows": data,
        "row_count": len(data),
    }
