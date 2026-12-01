import React, { useState } from 'react';

export default function ResultsTable({ columns, rows }) {
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const totalPages = Math.ceil(rows.length / pageSize);
  const pageRows = rows.slice(page * pageSize, (page + 1) * pageSize);

  if (!columns || columns.length === 0) return null;

  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 12,
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 20px',
        background: 'rgba(139,92,246,0.15)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}>
        <span style={{ fontSize: 16 }}>📊</span>
        <span style={{ fontWeight: 600, color: '#c4b5fd' }}>Results</span>
        <span style={{
          marginLeft: 'auto',
          fontSize: 12,
          color: '#94a3b8',
        }}>
          {rows.length} row{rows.length !== 1 ? 's' : ''} returned
        </span>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col} style={{
                  padding: '10px 16px',
                  background: 'rgba(139,92,246,0.1)',
                  color: '#a78bfa',
                  textAlign: 'left',
                  fontWeight: 600,
                  fontSize: 12,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  borderBottom: '1px solid rgba(255,255,255,0.08)',
                  whiteSpace: 'nowrap',
                }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, ri) => (
              <tr key={ri} style={{
                background: ri % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
                transition: 'background 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,92,246,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = ri % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)'}
              >
                {columns.map((col) => (
                  <td key={col} style={{
                    padding: '9px 16px',
                    color: '#e2e8f0',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    maxWidth: 250,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}>
                    {String(row[col] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: '12px 20px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}>
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            style={pageBtnStyle(page === 0)}
          >← Prev</button>
          <span style={{ fontSize: 13, color: '#94a3b8' }}>
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            style={pageBtnStyle(page === totalPages - 1)}
          >Next →</button>
        </div>
      )}
    </div>
  );
}

const pageBtnStyle = (disabled) => ({
  padding: '5px 14px',
  borderRadius: 6,
  border: '1px solid rgba(139,92,246,0.4)',
  background: disabled ? 'rgba(255,255,255,0.03)' : 'rgba(139,92,246,0.15)',
  color: disabled ? '#475569' : '#c4b5fd',
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontSize: 13,
  transition: 'all 0.2s',
});
