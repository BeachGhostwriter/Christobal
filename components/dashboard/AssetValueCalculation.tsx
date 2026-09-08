'use client';
import { useEffect, useMemo, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { C, Panel, StatCard } from './ChristobalDashboard';

interface ToolType {
  id: number;
  category: 'industrial' | 'mining';
  key: string;
  label: string;
  source_file: string;
}

interface CurvePoint {
  rav_tool_type_id: number;
  design_tonnes: string;
  value_eur: string;
  inflation_index: string;
}

interface AssignedTool {
  tool_id: number;
  process_line_code: string;
  tool_label: string | null;
  plant_code: string | null;
  country: string | null;
  design_tonnes: string | null;
  rav_tool_type_id: number;
  site_id: number | null;
  site_name: string | null;
  site_assets: string | null;
}

function interpolate(points: { x: number; y: number }[], tonnes: number): number | null {
  if (points.length === 0) return null;
  const sorted = [...points].sort((a, b) => a.x - b.x);
  if (tonnes < sorted[0].x || tonnes > sorted[sorted.length - 1].x) return null;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (tonnes >= sorted[i].x && tonnes <= sorted[i + 1].x) {
      const { x: x0, y: y0 } = sorted[i];
      const { x: x1, y: y1 } = sorted[i + 1];
      if (x0 === x1) return y0;
      const t = (tonnes - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return sorted[sorted.length - 1].y;
}

export default function AssetValueCalculation() {
  const [toolTypes, setToolTypes] = useState<ToolType[]>([]);
  const [curvePoints, setCurvePoints] = useState<CurvePoint[]>([]);
  const [assignedTools, setAssignedTools] = useState<AssignedTool[]>([]);
  const [category, setCategory] = useState<'industrial' | 'mining'>('industrial');
  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null);
  const [inputTonnes, setInputTonnes] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/data/rav')
      .then(r => r.json())
      .then(res => {
        if (res.error) throw new Error(res.error);
        setToolTypes(res.toolTypes);
        setCurvePoints(res.curvePoints);
        setAssignedTools(res.assignedTools);
        const first = res.toolTypes.find((t: ToolType) => t.category === 'industrial') ?? res.toolTypes[0];
        if (first) setSelectedTypeId(first.id);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const typesInCategory = useMemo(() => toolTypes.filter(t => t.category === category), [toolTypes, category]);
  const selectedType = toolTypes.find(t => t.id === selectedTypeId);

  const curveForSelected = useMemo(() => {
    return curvePoints
      .filter(p => p.rav_tool_type_id === selectedTypeId)
      .map(p => ({ x: Number(p.design_tonnes), y: Number(p.value_eur) }))
      .sort((a, b) => a.x - b.x);
  }, [curvePoints, selectedTypeId]);

  const chartData = curveForSelected.map(p => ({ design_tonnes: p.x, value_keur: p.y }));

  const computedValue = useMemo(() => {
    const tonnes = Number(inputTonnes);
    if (!tonnes || tonnes <= 0) return null;
    return interpolate(curveForSelected, tonnes);
  }, [inputTonnes, curveForSelected]);

  const toolsOfSelectedType = assignedTools.filter(t => t.rav_tool_type_id === selectedTypeId);

  if (loading) return <div style={{ color: C.textMuted, padding: 40, textAlign: 'center' }}>Loading RAV tables…</div>;
  if (error) return <div style={{ color: C.danger, padding: 40, textAlign: 'center' }}>Error: {error}</div>;

  return (
    <div>
      <Panel style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, color: C.textMuted }}>
          Replacement Asset Value (RAV) estimated from the Power Law capacity-cost tables
          (AM 2008 estimation table for industrial tools, AM 2009 mining table for mining assets).
          Used to verify the RAV that feeds NLE and PML calculations elsewhere in Christobal.
        </div>
      </Panel>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        {(['industrial', 'mining'] as const).map(c => (
          <button key={c} onClick={() => { setCategory(c); setInputTonnes(''); }} style={{
            background: category === c ? C.accent : C.panelBorder,
            color: category === c ? '#fff' : C.text,
            border: 'none', borderRadius: 4, padding: '5px 14px',
            fontSize: 11, fontWeight: 600, cursor: 'pointer',
          }}>
            {c === 'industrial' ? 'Industrial Tools (2008)' : 'Mining Assets (2009)'}
          </button>
        ))}
      </div>

      {/* Sub-tabs, one per RAV tool type */}
      <div style={{
        display: 'flex', gap: 4, flexWrap: 'wrap', padding: '8px 0',
        borderBottom: `1px solid ${C.panelBorder}`, marginBottom: 16,
      }}>
        {typesInCategory.map(t => (
          <button key={t.id} onClick={() => { setSelectedTypeId(t.id); setInputTonnes(''); }} style={{
            background: 'none', border: 'none',
            borderBottom: t.id === selectedTypeId ? `2px solid ${C.accent}` : '2px solid transparent',
            color: t.id === selectedTypeId ? C.accent : C.textMuted,
            padding: '6px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {selectedType && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <Panel title={`${selectedType.label} — Value Estimation Curve`}>
              <div style={{ fontSize: 10, color: C.textMuted, marginBottom: 8 }}>
                Source: {selectedType.source_file} · Power Law capacity-cost estimation (k€)
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.panelBorder} />
                  <XAxis dataKey="design_tonnes" tick={{ fill: C.textMuted, fontSize: 9 }}
                    tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                  <YAxis tick={{ fill: C.textMuted, fontSize: 9 }}
                    tickFormatter={v => `€${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.panelBorder}`, fontSize: 11 }}
                    formatter={(v) => [`€${Number(v).toLocaleString()}k`, 'Value']}
                    labelFormatter={l => `${Number(l).toLocaleString()} design tonnes`} />
                  <Line type="monotone" dataKey="value_keur" stroke={C.teal} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </Panel>

            <Panel title="RAV Calculator">
              <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 10 }}>
                Enter a tool&apos;s design capacity (tonnes) to interpolate its replacement value
                from the {selectedType.label} curve above.
              </div>
              <input
                type="number"
                placeholder="Design tonnes"
                value={inputTonnes}
                onChange={e => setInputTonnes(e.target.value)}
                style={{
                  width: '100%', background: C.bg, border: `1px solid ${C.panelBorder}`,
                  color: C.heading, borderRadius: 4, padding: '8px 10px', fontSize: 13, marginBottom: 12,
                }}
              />
              {computedValue !== null ? (
                <StatCard label="Estimated Replacement Value" value={`€${(computedValue / 1000).toFixed(1)}M`}
                  sub="Interpolated from Power Law curve" col={C.success} />
              ) : inputTonnes ? (
                <div style={{ fontSize: 11, color: C.warn }}>
                  Outside curve range ({curveForSelected[0]?.x.toLocaleString()} – {curveForSelected[curveForSelected.length - 1]?.x.toLocaleString()} t)
                </div>
              ) : null}
            </Panel>
          </div>

          <Panel title={`Tools Assigned to ${selectedType.label} — RAV Verification`}>
            {toolsOfSelectedType.length === 0 ? (
              <div style={{ fontSize: 11, color: C.textMuted }}>
                No Christobal tools are currently assigned to this RAV type. Assignment happens by
                setting a tool&apos;s design_tonnes and rav_tool_type_id (via the RAV calculator&apos;s save action).
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${C.panelBorder}` }}>
                    {['Tool', 'Site', 'Design Tonnes', 'Computed RAV', 'Site Assets ($M)'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '6px 8px', color: C.textMuted, fontWeight: 600, fontSize: 10 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {toolsOfSelectedType.map(t => {
                    const tonnes = t.design_tonnes ? Number(t.design_tonnes) : null;
                    const rav = tonnes ? interpolate(curveForSelected, tonnes) : null;
                    return (
                      <tr key={t.tool_id} style={{ borderBottom: '1px solid rgba(28,46,68,0.5)' }}>
                        <td style={{ padding: '8px', color: C.heading }}>{t.tool_label ?? t.process_line_code}</td>
                        <td style={{ padding: '8px', color: C.text }}>{t.site_name ?? '—'}</td>
                        <td style={{ padding: '8px', color: C.text }}>{tonnes?.toLocaleString() ?? '—'}</td>
                        <td style={{ padding: '8px', color: C.success }}>{rav ? `€${(rav / 1000).toFixed(1)}M` : '—'}</td>
                        <td style={{ padding: '8px', color: C.text }}>{t.site_assets ? `$${Number(t.site_assets).toLocaleString()}M` : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
