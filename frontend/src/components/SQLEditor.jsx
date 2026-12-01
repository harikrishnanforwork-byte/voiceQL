import React, { useState } from 'react';
import { runRawSQL, validateSQL } from '../services/api';
import SQLDisplay from './SQLDisplay';
import ResultsTable from './ResultsTable';
import ChartView from './ChartView';

export default function SQLEditor({ onResult }) {
  const [sql, setSql] = useState('SELECT * FROM employees LIMIT 10');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [validation, setValidation] = useState(null);

  const handleValidate = async () => {
    try {
      const res = await validateSQL(sql);
      setValidation(res.data);
    } catch (err) {
      setValidation({ valid: false, error: 'Validation request failed' });
    }
  };

  const handleRun = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await runRawSQL(sql);
      setResult(res.data);
      if (onResult) onResult(res.data);
    } catch (err) {
      setResult({ error: err.response?.data?.detail || 'Query failed', valid: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ position: 'relative' }}>
        <textarea
          value={sql}
          onChange={e => { setSql(e.target.value); setValidation(null); }}
          rows={5}
          style={{
            width: '100%',
            background: 'rgba(0,0,0,0.3)',
            border: '1px solid rgba(139,92,246,0.3)',
            borderRadius: 10,
            padding: '12px 16px',
            color: '#93c5fd',
            fontFamily: "'Fira Code', 'Courier New', monospace",
            fontSize: 13,
            lineHeight: 1.6,
            resize: 'vertical',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = 'rgba(139,92,246,0.7)'}
          onBlur={e => e.target.style.borderColor = 'rgba(139,92,246,0.3)'}
          placeholder="Write your SQL query here (SELECT only)..."
          spellCheck={false}
        />
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={handleValidate} style={secondaryBtnStyle}>
          🔍 Validate
        </button>
        <button onClick={handleRun} disabled={loading} style={primaryBtnStyle(loading)}>
          {loading ? '⌛ Running…' : '▶ Run Query'}
        </button>
      </div>

      {/* Validation badge */}
      {validation && (
        <div style={{
          padding: '8px 14px',
          borderRadius: 8,
          background: validation.valid ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
          border: `1px solid ${validation.valid ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
          color: validation.valid ? '#86efac' : '#fca5a5',
          fontSize: 13,
        }}>
          {validation.valid
            ? `✓ Valid — ready to run. ${validation.query !== sql ? '(LIMIT added)' : ''}`
            : `✗ ${validation.error}`}
        </div>
      )}

      {/* Results */}
      {result && (
        <>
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
        </>
      )}
    </div>
  );
}

const primaryBtnStyle = (disabled) => ({
  padding: '10px 24px',
  borderRadius: 8,
  border: 'none',
  background: disabled ? '#3730a3' : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
  color: '#fff',
  fontWeight: 600,
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontSize: 14,
  transition: 'all 0.2s',
  flex: 1,
});

const secondaryBtnStyle = {
  padding: '10px 24px',
  borderRadius: 8,
  border: '1px solid rgba(139,92,246,0.4)',
  background: 'rgba(139,92,246,0.1)',
  color: '#c4b5fd',
  fontWeight: 600,
  cursor: 'pointer',
  fontSize: 14,
  transition: 'all 0.2s',
};
