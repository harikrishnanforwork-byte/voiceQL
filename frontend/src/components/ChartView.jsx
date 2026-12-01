import React, { useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const PALETTE = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#3b82f6', '#84cc16'];

function detectChartType(columns, rows) {
  if (!rows || rows.length === 0 || !columns || columns.length < 2) return null;
  const numericCols = columns.filter(col =>
    typeof rows[0][col] === 'number' || !isNaN(Number(rows[0][col]))
  );
  const textCols = columns.filter(col => isNaN(Number(rows[0][col])));
  if (numericCols.length === 0) return null;
  if (rows.length <= 10 && textCols.length >= 1 && numericCols.length === 1) return 'pie';
  if (textCols.length >= 1 && numericCols.length >= 1) return 'bar';
  return 'line';
}

export default function ChartView({ columns, rows }) {
  const [chartType, setChartType] = useState('auto');

  if (!columns || !rows || rows.length === 0) return null;

  const autoType = detectChartType(columns, rows);
  const type = chartType === 'auto' ? autoType : chartType;
  if (!type) return null;

  const textCols = columns.filter(col => isNaN(Number(rows[0][col])));
  const numericCols = columns.filter(col => !isNaN(Number(rows[0][col])) && col !== textCols[0]);
  const xKey = textCols[0] || columns[0];
  const yKeys = numericCols.length ? numericCols : columns.slice(1);

  const data = rows.map(row => {
    const entry = { [xKey]: String(row[xKey]) };
    yKeys.forEach(k => { entry[k] = Number(row[k]) || 0; });
    return entry;
  });

  const btnStyle = (active) => ({
    padding: '5px 14px',
    borderRadius: 6,
    border: `1px solid ${active ? '#8b5cf6' : 'rgba(255,255,255,0.1)'}`,
    background: active ? 'rgba(139,92,246,0.3)' : 'rgba(255,255,255,0.03)',
    color: active ? '#e9d5ff' : '#94a3b8',
    cursor: 'pointer',
    fontSize: 13,
    transition: 'all 0.2s',
  });

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    return (
      <div style={{
        background: 'rgba(15,12,41,0.95)',
        border: '1px solid rgba(139,92,246,0.4)',
        borderRadius: 8,
        padding: '10px 14px',
        fontSize: 13,
      }}>
        <p style={{ color: '#c4b5fd', marginBottom: 4, fontWeight: 600 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>
            {p.name}: <strong>{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</strong>
          </p>
        ))}
      </div>
    );
  };

  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 12,
      padding: '16px 20px',
      marginBottom: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <span style={{ fontSize: 16 }}>📈</span>
        <span style={{ fontWeight: 600, color: '#c4b5fd' }}>Visualization</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          {['auto', 'bar', 'line', 'pie'].map(t => (
            <button key={t} style={btnStyle(chartType === t)} onClick={() => setChartType(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        {type === 'pie' ? (
          <PieChart>
            <Pie data={data} dataKey={yKeys[0]} nameKey={xKey} outerRadius={120}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
              {data.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        ) : type === 'line' ? (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey={xKey} tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {yKeys.map((k, i) => (
              <Line key={k} type="monotone" dataKey={k} stroke={PALETTE[i % PALETTE.length]}
                strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            ))}
          </LineChart>
        ) : (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey={xKey} tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {yKeys.map((k, i) => (
              <Bar key={k} dataKey={k} fill={PALETTE[i % PALETTE.length]} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
