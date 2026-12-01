"""
SQL Generation Service — converts natural language to SQL using Google Gemini.
Falls back to a rule-based approach if Gemini is not configured.
"""

import os
import re
from app.database import get_schema

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")


def _build_prompt(user_question: str, schema: str) -> str:
    return f"""You are a helpful SQL assistant. Convert the user's natural language question into a valid SQLite SELECT query.

Database Schema:
{schema}

Rules:
- Only generate SELECT queries. Never INSERT, UPDATE, DELETE, DROP, etc.
- Use only table names and column names from the schema above.
- Use SQLite syntax.
- Return ONLY the raw SQL query, no explanation, no markdown code block, no backticks.

User Question: {user_question}

SQL Query:"""


def generate_sql_with_gemini(user_question: str) -> str:
    """Generate SQL using Google Gemini API (new google-genai SDK)."""
    schema = get_schema()
    prompt = _build_prompt(user_question, schema)

    try:
        from google import genai
        client = genai.Client(api_key=GEMINI_API_KEY)
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt,
        )
        raw = response.text.strip()
    except ImportError:
        # Fallback to old SDK if new one not installed
        import google.generativeai as genai_old
        genai_old.configure(api_key=GEMINI_API_KEY)
        model = genai_old.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        raw = response.text.strip()

    # Clean out any markdown fences if model adds them
    raw = re.sub(r"```sql\s*", "", raw, flags=re.IGNORECASE)
    raw = re.sub(r"```", "", raw)
    return raw.strip()


def generate_sql_rule_based(user_question: str) -> str:
    """
    Simple rule-based fallback SQL generator for common patterns.
    Used when Gemini API key is not set.
    """
    q = user_question.lower()

    # employees patterns
    if "employee" in q or "staff" in q or "worker" in q:
        if "highest salary" in q or "top salary" in q or "maximum salary" in q:
            return "SELECT name, department, salary FROM employees ORDER BY salary DESC LIMIT 1"
        if "department" in q and ("count" in q or "how many" in q):
            return "SELECT department, COUNT(*) as count FROM employees GROUP BY department"
        if "average salary" in q or "avg salary" in q:
            return "SELECT department, AVG(salary) as avg_salary FROM employees GROUP BY department"
        if "engineering" in q:
            return "SELECT * FROM employees WHERE department = 'Engineering'"
        if "marketing" in q:
            return "SELECT * FROM employees WHERE department = 'Marketing'"
        if "finance" in q:
            return "SELECT * FROM employees WHERE department = 'Finance'"
        return "SELECT * FROM employees LIMIT 50"

    # sales patterns
    if "sale" in q or "revenue" in q or "total amount" in q:
        if "product" in q:
            return """SELECT p.product_name, SUM(s.total_amount) as total_revenue, SUM(s.quantity) as units_sold
FROM sales s JOIN products p ON s.product_id = p.id
GROUP BY p.product_name ORDER BY total_revenue DESC"""
        return "SELECT * FROM sales LIMIT 50"

    # products patterns
    if "product" in q or "item" in q:
        if "expensive" in q or "highest price" in q:
            return "SELECT product_name, category, price FROM products ORDER BY price DESC LIMIT 5"
        if "cheap" in q or "lowest price" in q:
            return "SELECT product_name, category, price FROM products ORDER BY price ASC LIMIT 5"
        if "electronics" in q:
            return "SELECT * FROM products WHERE category = 'Electronics'"
        if "stock" in q or "inventory" in q:
            return "SELECT product_name, stock FROM products ORDER BY stock ASC"
        return "SELECT * FROM products LIMIT 50"

    # students patterns
    if "student" in q or "marks" in q or "grade" in q or "course" in q:
        if "top" in q or "highest marks" in q or "best" in q:
            return "SELECT name, course, marks, grade FROM students ORDER BY marks DESC LIMIT 5"
        if "bca" in q:
            return "SELECT * FROM students WHERE course = 'BCA'"
        if "mca" in q:
            return "SELECT * FROM students WHERE course = 'MCA'"
        if "mba" in q:
            return "SELECT * FROM students WHERE course = 'MBA'"
        if "average" in q or "avg" in q:
            return "SELECT course, AVG(marks) as avg_marks FROM students GROUP BY course"
        return "SELECT * FROM students LIMIT 50"

    # Default fallback
    return "SELECT name FROM employees LIMIT 10"


def generate_sql(user_question: str) -> str:
    """Main entry point. Use Gemini if API key set, else rule-based."""
    if GEMINI_API_KEY:
        try:
            return generate_sql_with_gemini(user_question)
        except Exception as e:
            print(f"[Gemini] Error: {e}. Falling back to rule-based.")
    return generate_sql_rule_based(user_question)
