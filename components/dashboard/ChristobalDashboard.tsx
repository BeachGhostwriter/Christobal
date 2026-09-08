'use client';
import { useState, useMemo, lazy, Suspense } from 'react';
import {
  PieChart, Pie, Tooltip, ResponsiveContainer, Cell, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line,
} from 'recharts';
import {
  DATA, Node, LEVELS, getNode, flattenSites, fmtUSD, calcHERA,
  genInvestmentData, genRecommendations, genSustainability, genConditionTrend,
} from './data';
import VulnHeatmap from './VulnHeatmap';
import IsoriskChart from './IsoriskChart';

const RecNetworkGraph = lazy(() => import('./RecNetworkGraph'));
const GlobeView = lazy(() => import('./GlobeView'));
const StabilityIndexView = lazy(() => import('./StabilityIndexView'));
const AssetValueCalculation = lazy(() => import('./AssetValueCalculation'));

export const C = {
  bg: '#0c141e', panel: '#131e2c', panelBorder: '#1c2e44', text: '#b0c4d8',
  textMuted: '#567390', heading: '#e4eef8', accent: '#3b9eff', accentDim: '#1a3a5c',
  warn: '#f0a830', danger: '#e05545', success: '#2ecc71', teal: '#1abc9c',
  purple: '#9b59b6',
  pieColors: ['#3b9eff', '#f0a830', '#2ecc71', '#e05545', '#9b59b6'],
};

type Tab = 'overview' | 'isorisk' | 'vulnerability' | 'network' | 'globe' | 'stability' | 'assetvalue';

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',     label: 'Overview' },
  { key: 'isorisk',      label: 'IsoRisk Chart' },
  { key: 'vulnerability',label: 'Vulnerability Map' },
  { key: 'network',      label: 'Rec. Network' },
  { key: 'globe',        label: 'Globe' },
  { key: 'stability',    label: 'Stability Index' },
  { key: 'assetvalue',   label: 'Asset Value Calculation' },
];

export function Panel({ title, children, style }: { title?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: C.panel, border: `1px solid ${C.panelBorder}`,
      borderRadius: 8, padding: '14px 16px', ...style,
    }}>
      {title && (
        <div style={{ fontSize: 10, fontWeight: 700, color: C.textMuted,
          letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10 }}>
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatCard({ label, value, sub, col }: { label: string; value: string; sub?: string; col?: string }) {
  return (
    <div style={{
      background: C.panel, border: `1px solid ${C.panelBorder}`,
      borderRadius: 8, padding: '12px 14px',
    }}>
      <div style={{ fontSize: 9, color: C.textMuted, fontWeight: 600,
        letterSpacing: 1.1, textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: col || C.heading, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 10, color: C.textMuted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function vulnColor(v: number) {
  if (v >= 0.45) return C.danger;
  if (v >= 0.35) return C.warn;
  if (v >= 0.25) return C.accent;
  return C.success;
}

export default function ChristobalDashboard({ userName, userRole }: { userName: string; userRole: string }) {
  const [path, setPath] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>('overview');
  const [networkSector, setNetworkSector] = useState<'normal' | 'mining'>('normal');

  const node = useMemo(() => getNode(path) ?? DATA.portfolio, [path]);
  const level = Math.min(path.length, LEVELS.length - 1);
  const childEntries = useMemo(() => Object.entries(node.children ?? {}), [node]);

  const isoItems = useMemo(() => {
    const base = node.children
      ? Object.entries(node.children).map(([k, n]) => [[...path, k], n] as [string[], Node])
      : [[path, node]] as [string[], Node][];
    return base.filter(([, n]) => n.vuln && n.nle);
  }, [node, path]);

  const hera = node.vuln && node.nle && node.pml
    ? calcHERA(node.vuln, node.nle, node.pml)
    : null;

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  }

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={{
        background: C.panel, borderBottom: `1px solid ${C.panelBorder}`,
        padding: '0 24px', display: 'flex', alignItems: 'center', height: 52, gap: 16, flexShrink: 0,
      }}>
        <svg width="22" height="22" viewBox="0 0 22 22" style={{ flexShrink: 0 }}>
          <circle cx="11" cy="11" r="10" fill="none" stroke={C.accent} strokeWidth="1.5" opacity="0.7"/>
          <circle cx="11" cy="11" r="5.5" fill="none" stroke={C.accent} strokeWidth="1" opacity="0.5"/>
          <circle cx="11" cy="11" r="2" fill={C.accent}/>
        </svg>
        <span style={{ color: C.heading, fontWeight: 700, fontSize: 15, letterSpacing: 0.5 }}>CHRISTOBAL</span>
        <span style={{ color: C.panelBorder }}>|</span>
        <span style={{ color: C.textMuted, fontSize: 11 }}>Risk Intelligence Platform</span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 11, color: C.textMuted }}>{userName}</span>
          <span style={{
            background: userRole === 'admin' ? C.accentDim : 'rgba(86,115,144,0.2)',
            color: userRole === 'admin' ? C.accent : C.textMuted,
            fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase',
            padding: '2px 6px', borderRadius: 3,
          }}>{userRole}</span>
          <button onClick={handleLogout} style={{
            background: 'none', border: `1px solid ${C.panelBorder}`, color: C.textMuted,
            borderRadius: 4, padding: '3px 10px', fontSize: 11, cursor: 'pointer',
          }}>Sign out</button>
        </div>
      </div>

      {/* Breadcrumb + level nav */}
      <div style={{
        background: C.panel, borderBottom: `1px solid ${C.panelBorder}`,
        padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
      }}>
        <button onClick={() => setPath([])} style={{
          background: 'none', border: 'none', color: path.length === 0 ? C.accent : C.textMuted,
          fontSize: 12, fontWeight: 600, cursor: 'pointer', padding: '2px 6px',
        }}>
          Portfolio
        </button>
        {path.map((seg, i) => (
          <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ color: C.panelBorder }}>›</span>
            <button onClick={() => setPath(path.slice(0, i + 1))} style={{
              background: 'none', border: 'none',
              color: i === path.length - 1 ? C.accent : C.textMuted,
              fontSize: 12, fontWeight: 600, cursor: 'pointer', padding: '2px 6px',
            }}>{seg}</button>
          </span>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: 10, color: C.textMuted }}>
          Level {level + 1} of {LEVELS.length} · {LEVELS[level]}
        </span>
      </div>

      {/* Child selector */}
      {childEntries.length > 0 && (
        <div style={{
          padding: '8px 24px', display: 'flex', gap: 6, flexWrap: 'wrap',
          borderBottom: `1px solid ${C.panelBorder}`, background: 'rgba(19,30,44,0.5)',
        }}>
          {childEntries.map(([key, child]) => (
            <button key={key}
              onClick={() => { setPath([...path, key]); setTab('overview'); }}
              style={{
                background: C.accentDim, color: C.text,
                border: `1px solid ${C.panelBorder}`, borderRadius: 4,
                padding: '4px 10px', fontSize: 11, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 5,
              }}>
              {child.vuln !== undefined && (
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: vulnColor(child.vuln ?? 0), flexShrink: 0,
                }} />
              )}
              {key}
              {child.vuln !== undefined && (
                <span style={{ color: vulnColor(child.vuln), fontSize: 9, fontWeight: 700 }}>
                  {(child.vuln * 100).toFixed(0)}%
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Tab bar */}
      <div style={{
        padding: '0 24px', display: 'flex', gap: 0,
        borderBottom: `1px solid ${C.panelBorder}`, background: C.panel,
      }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            background: 'none', border: 'none',
            borderBottom: tab === t.key ? `2px solid ${C.accent}` : '2px solid transparent',
            color: tab === t.key ? C.accent : C.textMuted,
            padding: '10px 16px', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            marginBottom: -1, transition: 'color 0.15s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, padding: '20px 24px', overflow: 'auto' }}>

        {/* ── Overview Tab ── */}
        {tab === 'overview' && (
          <div>
            {/* KPI row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 12, marginBottom: 20 }}>
              {node.vuln !== undefined && (
                <StatCard label="Vulnerability"
                  value={`${(node.vuln * 100).toFixed(1)}%`}
                  sub="IsoRisk rating"
                  col={vulnColor(node.vuln)} />
              )}
              {node.nle !== undefined && (
                <StatCard label="NLE" value={fmtUSD(node.nle)} sub="Normal Loss Expectancy" />
              )}
              {node.pml !== undefined && (
                <StatCard label="PML" value={fmtUSD(node.pml)} sub="Probable Max Loss" />
              )}
              {hera !== null && (
                <StatCard label="HERA"
                  value={hera.toFixed(2)}
                  sub="Risk appetite index"
                  col={hera > 15 ? C.danger : hera > 10 ? C.warn : C.success} />
              )}
              {node.assets !== undefined && (
                <StatCard label="Assets" value={`$${(node.assets).toLocaleString()}M`} sub="Replacement value" />
              )}
              {node.condition !== undefined && (
                <StatCard label="Condition"
                  value={`${node.condition}%`}
                  sub="Asset health index"
                  col={node.condition > 75 ? C.success : node.condition > 60 ? C.warn : C.danger} />
              )}
            </div>

            {/* Charts row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <Panel title="Investment Allocation ($M CapEx)">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={genInvestmentData(node)} dataKey="value" nameKey="name"
                      cx="50%" cy="50%" outerRadius={75} innerRadius={35}>
                      {genInvestmentData(node).map((_, i) => (
                        <Cell key={i} fill={C.pieColors[i % C.pieColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.panelBorder}`, fontSize: 11 }}
                      formatter={(v) => [`$${v}M`, '']} />
                    <Legend iconSize={8} wrapperStyle={{ fontSize: 10, color: C.text }} />
                  </PieChart>
                </ResponsiveContainer>
              </Panel>

              <Panel title="Recommendations">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={genRecommendations(node)} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.panelBorder} />
                    <XAxis dataKey="name" tick={{ fill: C.textMuted, fontSize: 10 }} />
                    <YAxis tick={{ fill: C.textMuted, fontSize: 9 }} />
                    <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.panelBorder}`, fontSize: 11 }} />
                    <Bar dataKey="count" name="Count">
                      {genRecommendations(node).map((r, i) => (
                        <Cell key={i} fill={r.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Panel>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Panel title="Sustainability Performance">
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={genSustainability(node)}>
                    <PolarGrid stroke={C.panelBorder} />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: C.textMuted, fontSize: 10 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: C.textMuted, fontSize: 8 }} />
                    <Radar name="Score" dataKey="value" stroke={C.accent} fill={C.accent} fillOpacity={0.25} />
                    <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.panelBorder}`, fontSize: 11 }}
                      formatter={(v) => [`${v}%`, '']} />
                  </RadarChart>
                </ResponsiveContainer>
              </Panel>

              <Panel title="Asset Condition Trend">
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={genConditionTrend(node)}>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.panelBorder} />
                    <XAxis dataKey="year" tick={{ fill: C.textMuted, fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: C.textMuted, fontSize: 9 }} />
                    <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.panelBorder}`, fontSize: 11 }}
                      formatter={(v) => [`${v}%`, 'Condition']} />
                    <Line type="monotone" dataKey="score" stroke={C.teal} strokeWidth={2}
                      dot={{ fill: C.teal, r: 3 }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Panel>
            </div>

            {/* Child table */}
            {childEntries.length > 0 && (
              <Panel title="Children" style={{ marginTop: 16 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${C.panelBorder}` }}>
                      {['Name', 'Vuln.', 'NLE', 'PML', 'Assets $M', 'Condition'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '6px 8px',
                          color: C.textMuted, fontWeight: 600, fontSize: 10, letterSpacing: 0.8 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {childEntries.map(([key, child]) => (
                      <tr key={key}
                        onClick={() => { setPath([...path, key]); setTab('overview'); }}
                        style={{
                          borderBottom: `1px solid rgba(28,46,68,0.5)`,
                          cursor: 'pointer', transition: 'background 0.1s',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(59,158,255,0.04)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                        <td style={{ padding: '8px 8px', color: C.heading, fontWeight: 500 }}>{key}</td>
                        <td style={{ padding: '8px 8px' }}>
                          {child.vuln !== undefined ? (
                            <span style={{ color: vulnColor(child.vuln), fontWeight: 700 }}>
                              {(child.vuln * 100).toFixed(1)}%
                            </span>
                          ) : '—'}
                        </td>
                        <td style={{ padding: '8px 8px', color: C.text }}>{child.nle ? fmtUSD(child.nle) : '—'}</td>
                        <td style={{ padding: '8px 8px', color: C.text }}>{child.pml ? fmtUSD(child.pml) : '—'}</td>
                        <td style={{ padding: '8px 8px', color: C.text }}>{child.assets ? `$${child.assets}M` : '—'}</td>
                        <td style={{ padding: '8px 8px' }}>
                          {child.condition !== undefined ? (
                            <span style={{ color: child.condition > 75 ? C.success : child.condition > 60 ? C.warn : C.danger }}>
                              {child.condition}%
                            </span>
                          ) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Panel>
            )}
          </div>
        )}

        {/* ── IsoRisk Tab ── */}
        {tab === 'isorisk' && (
          <Panel title={`IsoRisk Chart — ${path.length === 0 ? 'Portfolio' : path[path.length - 1]} (${isoItems.length} items)`}>
            <IsoriskChart
              items={isoItems}
              onDrill={newPath => { setPath(newPath); setTab('overview'); }}
            />
          </Panel>
        )}

        {/* ── Vulnerability Map Tab ── */}
        {tab === 'vulnerability' && (
          <Panel title="Vulnerability × Recommendation Impact Matrix">
            <VulnHeatmap />
          </Panel>
        )}

        {/* ── Network Tab ── */}
        {tab === 'network' && (
          <Panel title="Recommendation–Category Network">
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {(['normal', 'mining'] as const).map(s => (
                <button key={s} onClick={() => setNetworkSector(s)} style={{
                  background: networkSector === s ? C.accent : C.panelBorder,
                  color: networkSector === s ? '#fff' : C.text,
                  border: 'none', borderRadius: 4, padding: '4px 12px',
                  fontSize: 10, fontWeight: 600, cursor: 'pointer',
                }}>
                  {s === 'normal' ? 'Normal Operations' : 'Mining Sector'}
                </button>
              ))}
            </div>
            <Suspense fallback={<div style={{ color: C.textMuted, padding: 40, textAlign: 'center' }}>Loading…</div>}>
              <RecNetworkGraph sector={networkSector} />
            </Suspense>
          </Panel>
        )}

        {/* ── Globe Tab ── */}
        {tab === 'globe' && (
          <Panel title="Portfolio Globe — Asset Vulnerability by Location">
            <Suspense fallback={<div style={{ color: C.textMuted, padding: 40, textAlign: 'center' }}>Loading globe…</div>}>
              <GlobeView portfolioNode={DATA.portfolio} selectedPath={path} />
            </Suspense>
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 11, color: C.textMuted, fontWeight: 600,
                letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>
                All Sites at a Glance
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 8 }}>
                {flattenSites(DATA.portfolio)
                  .filter(([, n]) => n.vuln && n.nle)
                  .sort(([, a], [, b]) => (b.vuln ?? 0) - (a.vuln ?? 0))
                  .slice(0, 20)
                  .map(([p, n]) => (
                    <div key={p.join('/')}
                      onClick={() => { setPath(p); setTab('overview'); }}
                      style={{
                        background: 'rgba(19,30,44,0.6)', border: `1px solid ${C.panelBorder}`,
                        borderLeft: `3px solid ${vulnColor(n.vuln ?? 0)}`,
                        borderRadius: 6, padding: '8px 10px', cursor: 'pointer',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      }}>
                      <span style={{ fontSize: 11, color: C.text }}>{p[p.length - 1]}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: vulnColor(n.vuln ?? 0) }}>
                        {((n.vuln ?? 0) * 100).toFixed(1)}%
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </Panel>
        )}

        {/* ── Stability Index Tab ── */}
        {tab === 'stability' && (
          <Suspense fallback={<div style={{ color: C.textMuted, padding: 40, textAlign: 'center' }}>Loading…</div>}>
            <StabilityIndexView />
          </Suspense>
        )}

        {/* ── Asset Value Calculation Tab ── */}
        {tab === 'assetvalue' && (
          <Suspense fallback={<div style={{ color: C.textMuted, padding: 40, textAlign: 'center' }}>Loading…</div>}>
            <AssetValueCalculation />
          </Suspense>
        )}

      </div>
    </div>
  );
}
