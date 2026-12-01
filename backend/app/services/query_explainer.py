"""
Query Explainer Service — explains SQL queries in plain English.
"""

import re
import os

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")


def explain_sql_with_gemini(sql: str, user_question: str) -> str:
    """Use Gemini to explain the SQL query in simple English."""
    prompt = f"""Explain this SQL query in simple, non-technical English in 2–4 sentences.
Mention what the query does, which table(s) it reads from, and any filtering or sorting.

User's original question: "{user_question}"
SQL Query: {sql}

Explanation:"""
    try:
        from google import genai
        client = genai.Client(api_key=GEMINI_API_KEY)
        response = client.models.generate_content(model="gemini-2.0-flash", contents=prompt)
        return response.text.strip()
    except ImportError:
        import google.generativeai as genai_old
        genai_old.configure(api_key=GEMINI_API_KEY)
        model = genai_old.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()


def explain_sql_rule_based(sql: str) -> str:
    """Simple rule-based SQL explainer as fallback."""
    sql_upper = sql.upper()
    parts = []

    # What tables
    tables = re.findall(r"FROM\s+(\w+)", sql_upper)
    joins = re.findall(r"JOIN\s+(\w+)", sql_upper)
    all_tables = tables + joins
    if all_tables:
        parts.append(f"This query reads data from the **{', '.join(all_tables).lower()}** table(s).")

    # What columns / aggregation
    if "COUNT(" in sql_upper:
        parts.append("It counts the number of records.")
    if "SUM(" in sql_upper:
        parts.append("It calculates the total sum of a numeric column.")
    if "AVG(" in sql_upper:
        parts.append("It computes the average value.")
    if "MAX(" in sql_upper:
        parts.append("It finds the maximum value.")
    if "MIN(" in sql_upper:
        parts.append("It finds the minimum value.")

    # Filters
    where_match = re.search(r"WHERE (.+?)(?:GROUP|ORDER|LIMIT|$)", sql, re.IGNORECASE | re.DOTALL)
    if where_match:
        parts.append(f"Results are filtered based on the condition: `{where_match.group(1).strip()}`.")

    # Grouping
    group_match = re.search(r"GROUP BY (.+?)(?:ORDER|LIMIT|$)", sql, re.IGNORECASE | re.DOTALL)
    if group_match:
        parts.append(f"Results are grouped by **{group_match.group(1).strip()}**.")

    # Ordering
    order_match = re.search(r"ORDER BY (.+?)(?:LIMIT|$)", sql, re.IGNORECASE | re.DOTALL)
    if order_match:
        direction = "descending" if "DESC" in sql_upper else "ascending"
        parts.append(f"Results are sorted in {direction} order.")

    # Limit
    limit_match = re.search(r"LIMIT (\d+)", sql, re.IGNORECASE)
    if limit_match:
        parts.append(f"Only up to **{limit_match.group(1)}** records are returned.")

    return " ".join(parts) if parts else "This query retrieves data from the database."


def explain_sql(sql: str, user_question: str = "") -> str:
    """Main entry point for query explanation."""
    if GEMINI_API_KEY:
        try:
            return explain_sql_with_gemini(sql, user_question)
        except Exception as e:
            print(f"[Gemini Explain] Error: {e}. Falling back to rule-based.")
    return explain_sql_rule_based(sql)
