'use client';
import { useState } from 'react';
import { VULN_CATEGORIES, VULN_NORMAL, VULN_MINING, CAT_WEIGHTS, TIER_COLORS } from './data';

const C = {
  bg: '#0c141e', panelBorder: '#1c2e44', text: '#b0c4d8',
  textMuted: '#567390', heading: '#e4eef8', accent: '#3b9eff', warn: '#f0a830',
};

function heatColor(v: number): string {
  if (v === 0 || v === undefined) return 'rgba(255,255,255,0.03)';
  if (v >= 0.8) return 'rgba(224,85,69,0.85)';
  if (v >= 0.6) return 'rgba(240,168,48,0.75)';
  if (v >= 0.4) return 'rgba(59,158,255,0.55)';
  if (v >= 0.2) return 'rgba(46,204,113,0.4)';
  return 'rgba(46,204,113,0.15)';
}

export default function VulnHeatmap() {
  const [sector, setSector] = useState<'normal' | 'mining'>('normal');
  const recs = sector === 'normal' ? VULN_NORMAL : VULN_MINING;
  const [hovCell, setHovCell] = useState<[number, number] | null>(null);

  const cellW = 22, cellH = 16, labelW = 140, totalW = 30, topPad = 72, leftPad = labelW + 4;
  const svgW = leftPad + VULN_CATEGORIES.length * cellW + totalW + 10;
  const svgH = topPad + recs.length * cellH + 20;

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        {(['normal', 'mining'] as const).map(key => (
          <button key={key} onClick={() => { setSector(key); setHovCell(null); }}
            style={{
              background: sector === key ? C.accent : C.panelBorder,
              color: sector === key ? '#fff' : C.text,
              border: 'none', borderRadius: 4, padding: '4px 12px',
              fontSize: 10, fontWeight: 600, cursor: 'pointer', letterSpacing: 0.5,
            }}>
            {key === 'normal' ? 'Normal Operations' : 'Mining Sector'}
          </button>
        ))}
        <span style={{ fontSize: 9, color: C.textMuted, alignSelf: 'center', marginLeft: 8 }}>
          {recs.length} recommendations × {VULN_CATEGORIES.length} vulnerability categories
        </span>
      </div>

      <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', display: 'block' }}>
        {/* Tier group headers */}
        {(() => {
          const tierSpans: { tier: string; from: number; to: number }[] = [];
          let start = 0;
          for (let i = 0; i <= VULN_CATEGORIES.length; i++) {
            if (i === VULN_CATEGORIES.length || (i > 0 && VULN_CATEGORIES[i].tier !== VULN_CATEGORIES[i - 1].tier)) {
              tierSpans.push({ tier: VULN_CATEGORIES[start].tier, from: start, to: i - 1 });
              start = i;
            }
          }
          return tierSpans.map((ts, i) => (
            <g key={i}>
              <line x1={leftPad + ts.from * cellW} y1={4} x2={leftPad + (ts.to + 1) * cellW - 1} y2={4}
                stroke={TIER_COLORS[ts.tier]} strokeWidth="2.5" opacity="0.7" />
              <text x={leftPad + ((ts.from + ts.to + 1) / 2) * cellW} y={14}
                fill={TIER_COLORS[ts.tier]} fontSize="7" fontWeight="700" textAnchor="middle" opacity="0.85">
                {ts.tier.toUpperCase()}
              </text>
            </g>
          ));
        })()}

        {/* Column headers (rotated) */}
        {VULN_CATEGORIES.map((cat, ci) => (
          <text key={ci}
            x={leftPad + ci * cellW + cellW / 2} y={topPad - 6}
            fill={TIER_COLORS[cat.tier] || C.text}
            fontSize="6" fontWeight="600" textAnchor="end"
            transform={`rotate(-60, ${leftPad + ci * cellW + cellW / 2}, ${topPad - 6})`}>
            {cat.name}
          </text>
        ))}

        <text x={leftPad + VULN_CATEGORIES.length * cellW + totalW / 2} y={topPad - 6}
          fill={C.warn} fontSize="6.5" fontWeight="700" textAnchor="middle">Tot</text>

        {/* Rows */}
        {recs.map((rec, ri) => (
          <g key={ri}>
            <text x={labelW - 2} y={topPad + ri * cellH + cellH / 2 + 1}
              fill={C.text} fontSize="6.5" textAnchor="end" dominantBaseline="middle">
              {rec.title}
            </text>
            <text x={leftPad + VULN_CATEGORIES.length * cellW + totalW / 2}
              y={topPad + ri * cellH + cellH / 2 + 1}
              fill={C.warn} fontSize="6.5" fontWeight="700" textAnchor="middle" dominantBaseline="middle">
              {rec.total}
            </text>
            {VULN_CATEGORIES.map((_, ci) => {
              const w = rec.w[ci];
              const isHov = hovCell && hovCell[0] === ri && hovCell[1] === ci;
              return (
                <g key={ci}
                  onMouseEnter={() => setHovCell([ri, ci])}
                  onMouseLeave={() => setHovCell(null)}>
                  <rect
                    x={leftPad + ci * cellW} y={topPad + ri * cellH}
                    width={cellW - 1} height={cellH - 1} rx="1.5"
                    fill={heatColor(w)}
                    stroke={isHov ? C.heading : 'none'}
                    strokeWidth={isHov ? 1.5 : 0} />
                  {w > 0 && (
                    <text
                      x={leftPad + ci * cellW + cellW / 2 - 0.5}
                      y={topPad + ri * cellH + cellH / 2}
                      fill={w >= 0.6 ? '#fff' : C.text}
                      fontSize="5.5" fontWeight={w >= 0.8 ? '700' : '400'}
                      textAnchor="middle" dominantBaseline="middle"
                      style={{ pointerEvents: 'none' }}>
                      {w < 1 ? w.toFixed(1) : '1'}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        ))}

        {/* Hover tooltip */}
        {hovCell && (() => {
          const rec = recs[hovCell[0]];
          const cat = VULN_CATEGORIES[hovCell[1]];
          const w = rec.w[hovCell[1]];
          const tx = Math.min(leftPad + hovCell[1] * cellW, svgW - 170);
          const ty = Math.max(topPad + hovCell[0] * cellH - 30, 20);
          return (
            <g style={{ pointerEvents: 'none' }}>
              <rect x={tx} y={ty} width="165" height="26" rx="4"
                fill={C.bg} stroke={C.panelBorder} strokeWidth="1" opacity="0.97" />
              <text x={tx + 5} y={ty + 10} fill={C.heading} fontSize="6.5" fontWeight="700">
                {rec.title} → {cat.name}
              </text>
              <text x={tx + 5} y={ty + 20} fill={C.text} fontSize="6">
                Impact: {w} · Category weight: {CAT_WEIGHTS[hovCell[1]]}% · {cat.tier}
              </text>
            </g>
          );
        })()}

        {/* Legend */}
        <g transform={`translate(${leftPad}, ${svgH - 10})`}>
          {[{ v: 0.1, l: 'v.Low' }, { v: 0.2, l: 'Low' }, { v: 0.4, l: 'Med' },
            { v: 0.6, l: 'High' }, { v: 0.8, l: 'Crit' }, { v: 1, l: 'Max' }].map((leg, i) => (
            <g key={i}>
              <rect x={i * 60} y={0} width={8} height={7} rx="1" fill={heatColor(leg.v)} />
              <text x={i * 60 + 11} y={6.5} fill={C.textMuted} fontSize="5.5">{leg.l}</text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
