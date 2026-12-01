"""
Database setup: creates SQLite DB with sample tables and data.
"""

import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "database", "analytics.db")
DB_PATH = os.path.abspath(DB_PATH)


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def get_schema() -> str:
    """Return the schema of all tables as a string for AI context."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = [row[0] for row in cursor.fetchall()]
    schema_parts = []
    for table in tables:
        cursor.execute(f"PRAGMA table_info({table})")
        cols = cursor.fetchall()
        col_defs = ", ".join([f"{c[1]} {c[2]}" for c in cols])
        schema_parts.append(f"Table: {table} ({col_defs})")
    conn.close()
    return "\n".join(schema_parts)


def init_db():
    """Initialize database with sample data if not already created."""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = get_db_connection()
    cur = conn.cursor()

    # --- Employees table ---
    cur.execute("""
        CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            department TEXT NOT NULL,
            salary REAL NOT NULL,
            hire_date TEXT NOT NULL,
            city TEXT NOT NULL
        )
    """)

    # --- Products table ---
    cur.execute("""
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            stock INTEGER NOT NULL
        )
    """)

    # --- Sales table ---
    cur.execute("""
        CREATE TABLE IF NOT EXISTS sales (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER NOT NULL,
            employee_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            sale_date TEXT NOT NULL,
            total_amount REAL NOT NULL,
            FOREIGN KEY (product_id) REFERENCES products(id),
            FOREIGN KEY (employee_id) REFERENCES employees(id)
        )
    """)

    # --- Students table ---
    cur.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            course TEXT NOT NULL,
            marks INTEGER NOT NULL,
            grade TEXT NOT NULL,
            year INTEGER NOT NULL
        )
    """)

    # Seed data only if tables empty
    cur.execute("SELECT COUNT(*) FROM employees")
    if cur.fetchone()[0] == 0:
        employees = [
            ("Alice Johnson", "Engineering", 85000, "2020-03-15", "New York"),
            ("Bob Smith", "Marketing", 62000, "2019-07-22", "Los Angeles"),
            ("Carol White", "Engineering", 92000, "2018-11-01", "San Francisco"),
            ("David Brown", "HR", 55000, "2021-01-10", "Chicago"),
            ("Eva Green", "Marketing", 70000, "2020-06-18", "New York"),
            ("Frank Lee", "Engineering", 78000, "2022-03-05", "Austin"),
            ("Grace Kim", "Finance", 88000, "2017-09-14", "New York"),
            ("Henry Adams", "HR", 52000, "2023-02-28", "Chicago"),
            ("Isla Moore", "Finance", 95000, "2016-05-19", "San Francisco"),
            ("James Wilson", "Engineering", 83000, "2021-11-11", "Austin"),
        ]
        cur.executemany(
            "INSERT INTO employees (name, department, salary, hire_date, city) VALUES (?, ?, ?, ?, ?)",
            employees,
        )

    cur.execute("SELECT COUNT(*) FROM products")
    if cur.fetchone()[0] == 0:
        products = [
            ("Laptop Pro", "Electronics", 1299.99, 45),
            ("Wireless Mouse", "Electronics", 29.99, 200),
            ("Office Chair", "Furniture", 349.99, 30),
            ("Standing Desk", "Furniture", 599.99, 15),
            ("Notebook Set", "Stationery", 12.99, 500),
            ("Monitor 27inch", "Electronics", 449.99, 60),
            ("Keyboard Mech", "Electronics", 89.99, 120),
            ("Desk Lamp", "Furniture", 49.99, 80),
            ("USB Hub", "Electronics", 24.99, 250),
            ("Pen Set", "Stationery", 8.99, 1000),
        ]
        cur.executemany(
            "INSERT INTO products (product_name, category, price, stock) VALUES (?, ?, ?, ?)",
            products,
        )

    cur.execute("SELECT COUNT(*) FROM sales")
    if cur.fetchone()[0] == 0:
        sales = [
            (1, 1, 2, "2024-01-10", 2599.98),
            (2, 2, 5, "2024-01-12", 149.95),
            (3, 3, 1, "2024-01-15", 349.99),
            (6, 1, 1, "2024-02-01", 449.99),
            (7, 4, 3, "2024-02-05", 269.97),
            (1, 5, 1, "2024-02-10", 1299.99),
            (4, 6, 2, "2024-03-01", 1199.98),
            (5, 7, 10, "2024-03-05", 129.90),
            (9, 8, 4, "2024-03-12", 99.96),
            (2, 9, 2, "2024-04-01", 59.98),
            (1, 10, 3, "2024-04-10", 3899.97),
            (6, 2, 2, "2024-04-15", 899.98),
        ]
        cur.executemany(
            "INSERT INTO sales (product_id, employee_id, quantity, sale_date, total_amount) VALUES (?, ?, ?, ?, ?)",
            sales,
        )

    cur.execute("SELECT COUNT(*) FROM students")
    if cur.fetchone()[0] == 0:
        students = [
            ("Aarav Patel", "BCA", 88, "A", 2024),
            ("Bhavya Singh", "BCA", 74, "B", 2024),
            ("Chirag Mehta", "MCA", 91, "A+", 2024),
            ("Divya Nair", "BCA", 65, "C", 2024),
            ("Esha Verma", "MBA", 82, "A", 2024),
            ("Farhan Khan", "MCA", 55, "D", 2024),
            ("Gauri Sharma", "MBA", 93, "A+", 2024),
            ("Hritik Joshi", "BCA", 79, "B+", 2024),
            ("Isha Gupta", "MCA", 88, "A", 2024),
            ("Jay Malhotra", "MBA", 61, "C", 2024),
        ]
        cur.executemany(
            "INSERT INTO students (name, course, marks, grade, year) VALUES (?, ?, ?, ?, ?)",
            students,
        )

    conn.commit()
    conn.close()
    print(f"[DB] Initialized at {DB_PATH}")
