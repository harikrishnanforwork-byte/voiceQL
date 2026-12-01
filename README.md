# 🎙️ Voice-to-SQL Analytics Engine

**BCA Mini Project | Submitted by: Harikrishnan U | Class: BCA A**

---

## 📌 Project Overview

An AI-powered voice-based database query system that:
- 🎤 Accepts **voice commands** and converts speech → text
- 🧠 Uses **AI / rule-based NLP** to generate valid **SQL SELECT queries**
- 🔒 Enforces **read-only guardrails** (no INSERT/UPDATE/DELETE allowed)
- 📊 Displays results as **interactive tables and charts**
- 💡 Explains each generated query in **plain English**

---

## 🗂️ Project Structure

```
mini_project/
├── backend/
│   ├── main.py                      # FastAPI app entry point
│   ├── requirements.txt             # Python dependencies
│   └── app/
│       ├── database.py              # SQLite setup + sample data
│       ├── routers/
│       │   └── api.py               # All API endpoints
│       └── services/
│           ├── speech_service.py    # Whisper / SpeechRecognition
│           ├── sql_generator.py     # Gemini AI + rule-based SQL gen
│           ├── sql_validator.py     # SQLGlot-based validation
│           └── query_explainer.py   # Plain English explanation
├── frontend/
│   ├── package.json
│   ├── public/index.html
│   └── src/
│       ├── App.jsx                  # Main UI
│       ├── services/api.js          # Axios API calls
│       └── components/
│           ├── VoiceRecorder.jsx    # Mic recording UI
│           ├── SQLDisplay.jsx       # SQL + explanation cards
│           ├── ResultsTable.jsx     # Paginated data table
│           ├── ChartView.jsx        # Bar / Line / Pie charts
│           └── SQLEditor.jsx        # Manual SQL editor
├── database/
│   └── analytics.db                 # SQLite DB (auto-created)
├── start_backend.bat                # One-click backend start
└── start_frontend.bat               # One-click frontend start
```

---

## 🚀 How to Run

### Prerequisites
- **Python 3.9+** — [python.org](https://python.org)
- **Node.js 18+** — [nodejs.org](https://nodejs.org)

### Step 1 — Start the Backend
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```
OR simply double-click **`start_backend.bat`**

✅ API will be live at: http://localhost:8000  
📖 Swagger Docs: http://localhost:8000/docs

### Step 2 — Start the Frontend
```bash
cd frontend
npm install
npm start
```
OR simply double-click **`start_frontend.bat`**

✅ React app will open at: http://localhost:3000

---

## 🔑 Gemini API Key (Optional but Recommended)

For full AI-powered SQL generation:
1. Get a free key at: https://aistudio.google.com/app/apikey
2. Enter it in the app UI (🔑 button), or set environment variable:
   ```
   set GEMINI_API_KEY=AIza...
   ```
Without a key, the system uses a **built-in rule-based SQL generator** that handles common queries.

---

## 🗄️ Sample Database Tables

| Table | Columns |
|-------|---------|
| `employees` | id, name, department, salary, hire_date, city |
| `products` | id, product_name, category, price, stock |
| `sales` | id, product_id, employee_id, quantity, sale_date, total_amount |
| `students` | id, name, course, marks, grade, year |

---

## 💬 Example Voice/Text Queries

- *"Show all employees in Engineering"*
- *"Which product is the most expensive?"*
- *"Count employees by department"*
- *"Top 5 students by marks"*
- *"Average salary per department"*
- *"Total sales revenue per product"*

---

## 🛡️ Security Features (Read-Only Guardrails)

- ✅ Only `SELECT` queries are executed
- 🚫 `INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER` are blocked
- ✅ SQLGlot parses queries to verify statement type
- ✅ Automatic `LIMIT 500` applied to prevent data dumps
- 🚫 `PRAGMA`, `ATTACH`, `EXEC` commands are blocked

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/schema` | Get database schema |
| POST | `/api/query` | Full pipeline: NL → SQL → Execute → Explain |
| POST | `/api/transcribe` | Audio file → text |
| POST | `/api/validate-sql` | Validate SQL safety |
| POST | `/api/run-sql` | Run raw SQL (with validation) |

---

## 🛠️ Technologies Used

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Recharts, Axios |
| Backend | Python, FastAPI, Uvicorn |
| Database | SQLite (via sqlite3) |
| Speech Recognition | Whisper / SpeechRecognition (Google Web Speech API) |
| SQL Generation | Google Gemini 1.5 Flash + Rule-based fallback |
| SQL Validation | SQLGlot |
| Visualization | Recharts (Bar, Line, Pie charts) |

---

*Voice-to-SQL Analytics Engine — BCA Mini Project*
