import React from 'react';

const card = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 12,
  padding: '16px 20px',
  marginBottom: 16,
};

export default function SQLDisplay({ sql, explanation, valid, error }) {
  if (!sql && !error) return null;

  return (
    <div>
      {/* Generated SQL */}
      {sql && (
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 18 }}>🧠</span>
            <span style={{ fontWeight: 600, color: '#a78bfa' }}>Generated SQL</span>
            <span style={{
              marginLeft: 'auto',
              fontSize: 11,
              padding: '2px 10px',
              borderRadius: 20,
              background: valid ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
              color: valid ? '#86efac' : '#fca5a5',
              border: `1px solid ${valid ? 'rgba(34,197,94,0.4)' : 'rgba(239,68,68,0.4)'}`,
            }}>
              {valid ? '✓ Valid' : '✗ Invalid'}
            </span>
          </div>
          <pre style={{
            background: 'rgba(0,0,0,0.3)',
            borderRadius: 8,
            padding: '12px 16px',
            fontSize: 13,
            color: '#93c5fd',
            overflowX: 'auto',
            lineHeight: 1.6,
            margin: 0,
            fontFamily: "'Fira Code', 'Courier New', monospace",
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}>
            {sql}
          </pre>
        </div>
      )}

      {/* Explanation */}
      {explanation && (
        <div style={{ ...card, background: 'rgba(139,92,246,0.08)', borderColor: 'rgba(139,92,246,0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 18 }}>💡</span>
            <span style={{ fontWeight: 600, color: '#c4b5fd' }}>Query Explanation</span>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: '#ddd6fe' }}>{explanation}</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          ...card,
          background: 'rgba(239,68,68,0.1)',
          borderColor: 'rgba(239,68,68,0.4)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 18 }}>🚫</span>
            <span style={{ fontWeight: 600, color: '#fca5a5' }}>Security Block</span>
          </div>
          <p style={{ fontSize: 13, color: '#fecaca' }}>{error}</p>
        </div>
      )}
    </div>
  );
}
