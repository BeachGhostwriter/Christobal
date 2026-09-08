'use client';
import { useEffect, useMemo, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { C, Panel, StatCard } from './ChristobalDashboard';

interface Tool {
  id: number;
  process_line_code: string;
  plant_code: string | null;
  tool_label: string | null;
  tool_category: string;
  country: string | null;
  site_id: number | null;
}

interface Reading {
  tool_id: number;
  process_line_code: string;
  plant_code: string | null;
  tool_label: string | null;
  country: string | null;
  month_code: string;
  output: string;
  availability_ratio: string;
  utilization_rate: string;
  reliability_index: string | null;
}

export default function StabilityIndexView() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [selectedToolId, setSelectedToolId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/data/tools').then(r => r.json()),
      fetch('/api/data/stability-index').then(r => r.json()),
    ])
      .then(([toolsRes, readingsRes]) => {
        if (toolsRes.error || readingsRes.error) throw new Error(toolsRes.error || readingsRes.error);
        setTools(toolsRes.tools);
        setReadings(readingsRes.readings);
        if (readingsRes.readings.length > 0) setSelectedToolId(readingsRes.readings[0].tool_id);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const toolsWithData = useMemo(() => {
    const idsWithData = new Set(readings.map(r => r.tool_id));
    return tools.filter(t => idsWithData.has(t.id));
  }, [tools, readings]);

  const selectedReadings = useMemo(
    () => readings
      .filter(r => r.tool_id === selectedToolId)
      .map(r => ({ ...r, reliability_pct: r.reliability_index ? Number(r.reliability_index) * 100 : null })),
    [readings, selectedToolId]
  );

  const perToolSummary = useMemo(() => {
    const byTool = new Map<number, number[]>();
    for (const r of readings) {
      if (r.reliability_index === null) continue;
      const v = Number(r.reliability_index);
      if (!byTool.has(r.tool_id)) byTool.set(r.tool_id, []);
      byTool.get(r.tool_id)!.push(v);
    }
    return Array.from(byTool.entries()).map(([toolId, values]) => {
      const min = Math.min(...values);
      const max = Math.max(...values);
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      const variance = values.reduce((a, b) => a + (b - avg) ** 2, 0) / values.length;
      const tool = tools.find(t => t.id === toolId);
      return {
        toolId, tool,
        min, max, avg, spread: max - min,
        volatility: Math.sqrt(variance),
        months: values.length,
      };
    }).sort((a, b) => b.avg - a.avg);
  }, [readings, tools]);

  const selectedTool = tools.find(t => t.id === selectedToolId);
  const selectedSummary = perToolSummary.find(s => s.toolId === selectedToolId);

  if (loading) return <div style={{ color: C.textMuted, padding: 40, textAlign: 'center' }}>Loading stability index data…</div>;
  if (error) return <div style={{ color: C.danger, padding: 40, textAlign: 'center' }}>Error: {error}</div>;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 12, marginBottom: 20 }}>
        <StatCard label="Tools tracked" value={String(toolsWithData.length)} sub="With reliability history" />
        <StatCard label="Months of data" value={String(readings.length)} sub="Monthly GTB readings" />
        {selectedSummary && (
          <>
            <StatCard label="Avg reliability" value={`${(selectedSummary.avg * 100).toFixed(1)}%`}
              col={selectedSummary.avg > 0.7 ? C.success : selectedSummary.avg > 0.5 ? C.warn : C.danger} />
            <StatCard label="Spread" value={`${(selectedSummary.spread * 100).toFixed(1)}pt`} sub="Max − min reliability" />
            <StatCard label="Volatility" value={(selectedSummary.volatility * 100).toFixed(1)} sub="Std. deviation" />
          </>
        )}
      </div>

      <Panel title="Tool" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {toolsWithData.map(t => (
            <button key={t.id} onClick={() => setSelectedToolId(t.id)} style={{
              background: t.id === selectedToolId ? C.accent : C.accentDim,
              color: t.id === selectedToolId ? '#fff' : C.text,
              border: 'none', borderRadius: 4, padding: '4px 10px',
              fontSize: 11, cursor: 'pointer',
            }}>
              {t.tool_label ?? t.process_line_code} · {t.process_line_code} ({t.country})
            </button>
          ))}
        </div>
      </Panel>

      <Panel title={`Reliability Index Trend — ${selectedTool?.tool_label ?? ''} ${selectedTool?.process_line_code ?? ''}`} style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 10 }}>
          Trended over time to show whether recommendation completion is improving asset reliability.
          Formula: (Output / Availability Ratio × 100) ÷ Max Adjusted Output for this tool.
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={selectedReadings}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.panelBorder} />
            <XAxis dataKey="month_code" tick={{ fill: C.textMuted, fontSize: 9 }} />
            <YAxis domain={[0, 100]} tick={{ fill: C.textMuted, fontSize: 9 }} unit="%" />
            <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.panelBorder}`, fontSize: 11 }}
              formatter={(v) => [`${Number(v).toFixed(1)}%`, 'Reliability Index']} />
            <Legend wrapperStyle={{ fontSize: 10, color: C.text }} />
            <Line type="monotone" dataKey="reliability_pct" name="Reliability Index" stroke={C.accent} strokeWidth={2}
              dot={{ fill: C.accent, r: 2 }} activeDot={{ r: 5 }} connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="All Tools — Reliability Summary">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.panelBorder}` }}>
              {['Tool', 'Country', 'Months', 'Avg', 'Spread', 'Volatility'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '6px 8px', color: C.textMuted, fontWeight: 600, fontSize: 10 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {perToolSummary.map(s => (
              <tr key={s.toolId} onClick={() => setSelectedToolId(s.toolId)}
                style={{ borderBottom: '1px solid rgba(28,46,68,0.5)', cursor: 'pointer' }}>
                <td style={{ padding: '8px', color: C.heading }}>{s.tool?.tool_label ?? s.tool?.process_line_code}</td>
                <td style={{ padding: '8px', color: C.text }}>{s.tool?.country}</td>
                <td style={{ padding: '8px', color: C.text }}>{s.months}</td>
                <td style={{ padding: '8px', color: s.avg > 0.7 ? C.success : s.avg > 0.5 ? C.warn : C.danger, fontWeight: 700 }}>
                  {(s.avg * 100).toFixed(1)}%
                </td>
                <td style={{ padding: '8px', color: C.text }}>{(s.spread * 100).toFixed(1)}pt</td>
                <td style={{ padding: '8px', color: C.text }}>{(s.volatility * 100).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
