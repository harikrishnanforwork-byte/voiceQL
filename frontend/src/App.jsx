import React, { useState, useEffect } from 'react';
import VoiceRecorder from './components/VoiceRecorder';
import SQLDisplay from './components/SQLDisplay';
import ResultsTable from './components/ResultsTable';
import ChartView from './components/ChartView';
import SQLEditor from './components/SQLEditor';
import { runTextQuery, getSchema } from './services/api';

const TAB_VOICE = 'voice';
const TAB_SQL = 'sql';

export default function App() {
  const [activeTab, setActiveTab] = useState(TAB_VOICE);
  const [question, setQuestion] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [schema, setSchema] = useState('');
  const [showSchema, setShowSchema] = useState(false);

  useEffect(() => {
    getSchema()
      .then(res => setSchema(res.data.schema))
      .catch(() => setSchema('⚠ Could not load schema. Is the backend running?'));
  }, []);

  const handleQuery = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await runTextQuery(question, geminiKey);
      setResult({ ...res.data, error: null });
    } catch (err) {
      const errData = err.response?.data;
      setResult({
        error: errData?.error || errData?.detail || 'Request failed. Is the backend running on port 8000?',
        generated_sql: errData?.generated_sql || '',
        valid: false,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleQuery();
    }
  };

  const exampleQueries = [
    'Show all employees in Engineering',
    'Which product has the highest price?',
    'Count employees by department',
    'Show top 5 students by marks',
    'What is the average salary per department?',
    'Show total sales revenue per product',
  ];

  return (
    <div style={{ minHeight: '100vh', padding: '24px 16px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>

        {/* ── Header ── */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🎙️</div>
          <h1 style={{
            fontSize: 'clamp(24px, 5vw, 36px)',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #a78bfa, #60a5fa, #34d399)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: 8,
            lineHeight: 1.2,
          }}>
            Voice-to-SQL Analytics Engine
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 15 }}>
            Ask questions in plain English — by voice or text — and get instant database insights
          </p>
          <p style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>
            Submitted by: <strong style={{ color: '#a78bfa' }}>Harikrishnan U</strong> | BCA A
          </p>
        </div>

        {/* ── Tabs ── */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: 4 }}>
          {[{ id: TAB_VOICE, label: '🎤 Voice & Text Query' }, { id: TAB_SQL, label: '⌨️ SQL Editor' }].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              flex: 1,
              padding: '10px 0',
              borderRadius: 8,
              border: 'none',
              background: activeTab === tab.id ? 'rgba(139,92,246,0.4)' : 'transparent',
              color: activeTab === tab.id ? '#e9d5ff' : '#94a3b8',
              fontWeight: activeTab === tab.id ? 600 : 400,
              cursor: 'pointer',
              fontSize: 14,
              transition: 'all 0.2s',
            }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Voice/Text Tab ── */}
        {activeTab === TAB_VOICE && (
          <div>
            {/* Main card */}
            <div style={cardStyle}>

              {/* Voice Recorder */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
                <VoiceRecorder
                  onTranscription={(text) => setQuestion(text)}
                  disabled={loading}
                />
              </div>

              {/* Question input */}
              <div style={{ marginBottom: 16 }}>
                <textarea
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={3}
                  placeholder="Speak or type your question... e.g. 'Show all employees in Engineering'"
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.25)',
                    border: '1px solid rgba(139,92,246,0.3)',
                    borderRadius: 10,
                    padding: '12px 16px',
                    color: '#e2e8f0',
                    fontSize: 15,
                    resize: 'none',
                    outline: 'none',
                    fontFamily: 'inherit',
                    lineHeight: 1.6,
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(139,92,246,0.7)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(139,92,246,0.3)'}
                />
              </div>

              {/* Gemini API Key (optional) */}
              <div style={{ marginBottom: 16 }}>
                <button onClick={() => setShowKeyInput(!showKeyInput)} style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}>
                  🔑 {showKeyInput ? 'Hide' : 'Add'} Gemini API Key (optional — for AI-powered SQL generation)
                </button>
                {showKeyInput && (
                  <input
                    type="password"
                    value={geminiKey}
                    onChange={e => setGeminiKey(e.target.value)}
                    placeholder="AIza..."
                    style={{
                      marginTop: 8,
                      width: '100%',
                      background: 'rgba(0,0,0,0.2)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 8,
                      padding: '8px 14px',
                      color: '#e2e8f0',
                      fontSize: 13,
                      outline: 'none',
                    }}
                  />
                )}
              </div>

              {/* Submit button */}
              <button
                onClick={handleQuery}
                disabled={loading || !question.trim()}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: 10,
                  border: 'none',
                  background: loading || !question.trim()
                    ? '#3730a3'
                    : 'linear-gradient(135deg, #7c3aed, #4f46e5, #2563eb)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 16,
                  cursor: loading || !question.trim() ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: loading ? 'none' : '0 4px 20px rgba(124,58,237,0.4)',
                }}
              >
                {loading ? '⌛ Generating SQL & Fetching Results…' : '🚀 Analyze Query'}
              </button>

              {/* Example queries */}
              <div style={{ marginTop: 20 }}>
                <p style={{ fontSize: 12, color: '#475569', marginBottom: 10 }}>Try an example:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {exampleQueries.map(q => (
                    <button key={q} onClick={() => setQuestion(q)} style={{
                      padding: '5px 12px',
                      borderRadius: 20,
                      border: '1px solid rgba(99,102,241,0.3)',
                      background: 'rgba(99,102,241,0.1)',
                      color: '#a5b4fc',
                      cursor: 'pointer',
                      fontSize: 12,
                      transition: 'all 0.2s',
                    }}>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Results section */}
            {result && (
              <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <SQLDisplay
                  sql={result.generated_sql}
                  explanation={result.explanation}
                  valid={result.valid}
                  error={result.error}
                />
                {result.columns && result.rows && (
                  <>
                    <ChartView columns={result.columns} rows={result.rows} />
                    <ResultsTable columns={result.columns} rows={result.rows} />
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── SQL Editor Tab ── */}
        {activeTab === TAB_SQL && (
          <div style={cardStyle}>
            <h3 style={{ color: '#c4b5fd', fontWeight: 600, marginBottom: 16 }}>
              ✍️ Manual SQL Editor
            </h3>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>
              Write your own SQL queries. Only SELECT statements are allowed (read-only guardrails active).
            </p>
            <SQLEditor />
          </div>
        )}

        {/* ── Schema Panel ── */}
        <div style={{ marginTop: 20 }}>
          <button onClick={() => setShowSchema(!showSchema)} style={{
            width: '100%',
            padding: '12px',
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.03)',
            color: '#64748b',
            cursor: 'pointer',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}>
            <span>🗄️</span>
            {showSchema ? 'Hide' : 'Show'} Database Schema
            <span>{showSchema ? '▲' : '▼'}</span>
          </button>
          {showSchema && (
            <div style={{
              marginTop: 8,
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 10,
              padding: '14px 18px',
            }}>
              <pre style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap' }}>
                {schema || 'Loading schema…'}
              </pre>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div style={{ textAlign: 'center', marginTop: 32, color: '#334155', fontSize: 12 }}>
          <p>Voice-to-SQL Analytics Engine • BCA Mini Project • Harikrishnan U</p>
          <p style={{ marginTop: 4 }}>
            Backend: <code style={{ color: '#475569' }}>FastAPI + SQLite + SQLGlot</code> &nbsp;|&nbsp;
            Frontend: <code style={{ color: '#475569' }}>React + Recharts</code>
          </p>
        </div>

      </div>
    </div>
  );
}

const cardStyle = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 16,
  padding: '28px 24px',
  backdropFilter: 'blur(10px)',
};
