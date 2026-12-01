"""
SQL Validation Service — allows only safe SELECT queries using SQLGlot.
"""

import re
import sqlglot
from sqlglot import exp


BLOCKED_KEYWORDS = [
    r"\bINSERT\b", r"\bUPDATE\b", r"\bDELETE\b", r"\bDROP\b",
    r"\bCREATE\b", r"\bALTER\b", r"\bTRUNCATE\b", r"\bEXEC\b",
    r"\bEXECUTE\b", r"\bGRANT\b", r"\bREVOKE\b", r"\bATTACH\b",
    r"\bDETACH\b", r"\bPRAGMA\b",
]

MAX_ROWS = 500


class SQLValidationError(Exception):
    pass


def validate_sql(query: str) -> str:
    """
    Validates an SQL query:
    1. Checks for dangerous keywords via regex.
    2. Parses with SQLGlot to ensure it's a SELECT statement.
    3. Adds LIMIT if missing.
    Returns cleaned query string or raises SQLValidationError.
    """
    query = query.strip().rstrip(";")

    # 1. Keyword block check
    upper_q = query.upper()
    for pattern in BLOCKED_KEYWORDS:
        if re.search(pattern, upper_q):
            raise SQLValidationError(
                f"Unsafe operation detected. Only SELECT queries are allowed."
            )

    # 2. Parse with SQLGlot
    try:
        parsed = sqlglot.parse_one(query, dialect="sqlite")
    except Exception as e:
        raise SQLValidationError(f"Could not parse SQL query: {e}")

    if not isinstance(parsed, exp.Select):
        raise SQLValidationError("Only SELECT statements are permitted.")

    # 3. Ensure LIMIT
    if parsed.args.get("limit") is None:
        query = f"{query} LIMIT {MAX_ROWS}"

    return query


def get_validation_report(query: str) -> dict:
    """Returns a validation result dict."""
    try:
        clean_query = validate_sql(query)
        return {"valid": True, "query": clean_query, "error": None}
    except SQLValidationError as e:
        return {"valid": False, "query": query, "error": str(e)}
