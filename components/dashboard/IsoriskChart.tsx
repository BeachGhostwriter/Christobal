'use client';
import { useState } from 'react';
import { Node, fmtUSD } from './data';

const C = {
  bg: '#0c141e', panelBorder: '#1c2e44', text: '#b0c4d8',
  textMuted: '#567390', heading: '#e4eef8', accent: '#3b9eff',
  warn: '#f0a830', danger: '#e05545', success: '#2ecc71', teal: '#1abc9c',
};

interface Props {
  items: Array<[string[], Node]>;
  onDrill: (path: string[]) => void;
}

export default function IsoriskChart({ items, onDrill }: Props) {
  const W = 560, H = 440;
  const pad = { top: 30, right: 30, bottom: 50, left: 70 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;
  const [hovered, setHovered] = useState<number | null>(null);

  const vMin = 0.05, vMax = 0.55;
  const nleFloor = 500000;
  const nleCeil  = 400000000;
  const logMin = Math.log10(nleFloor);
  const logMax = Math.log10(nleCeil);

  function sx(v: number) { return pad.left + ((v - vMin) / (vMax - vMin)) * cw; }
  function sy(nle: number) {
    const logV = Math.log10(Math.max(nle, nleFloor));
    return pad.top + ch - ((logV - logMin) / (logMax - logMin)) * ch;
  }

  const maxAssets = Math.max(...items.map(([, n]) => n.assets || 1), 1);

  function maxCurve(v: number) { return 20000 * Math.pow(v, -1.2) * 1000; }
  function minCurve(v: number) { return 3500  * Math.pow(v, -1.0) * 1000; }

  function curvePath(fn: (v: number) => number) {
    const pts: string[] = [];
    const step = 0.003;
    for (let v = Math.max(vMin, 0.1); v <= vMax; v += step) {
      const nle = fn(v);
      if (nle < nleFloor || nle > nleCeil) continue;
      pts.push(`${sx(v).toFixed(1)},${sy(nle).toFixed(1)}`);
    }
    return pts.length > 1 ? 'M' + pts.join('L') : '';
  }

  function zonePath(
    fnTop: ((v: number) => number) | null,
    fnBot: ((v: number) => number) | null,
    topCeil: number,
    botFloor: number,
  ) {
    const pts: number[][] = [];
    const step = 0.003;
    const vStart = Math.max(vMin, 0.1);
    for (let v = vStart; v <= vMax; v += step) {
      const nle = fnTop ? fnTop(v) : topCeil;
      pts.push([sx(v), sy(Math.max(nleFloor, Math.min(nleCeil, nle)))]);
    }
    for (let v = vMax; v >= vStart; v -= step) {
      const nle = fnBot ? fnBot(v) : botFloor;
      pts.push([sx(v), sy(Math.max(nleFloor, Math.min(nleCeil, nle)))]);
    }
    if (pts.length < 4) return '';
    return 'M' + pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L') + 'Z';
  }

  const aboveMaxPath = zonePath(null, maxCurve, nleCeil, 0);
  const appetitePath = zonePath(maxCurve, minCurve, 0, 0);
  const belowMinPath = zonePath(minCurve, null, 0, nleFloor);

  const yTicks = [1e6, 5e6, 10e6, 50e6, 100e6, 200e6];
  const xTicks = [0.1, 0.2, 0.3, 0.4, 0.5];

  function pointColor(vuln: number, nle: number) {
    const mc = maxCurve(vuln);
    const mn = minCurve(vuln);
    if (nle > mc) return C.danger;
    if (nle > mn) return C.warn;
    return C.success;
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
      <defs>
        <filter id="glow2">
          <feGaussianBlur stdDeviation="3" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <clipPath id="chartClip">
          <rect x={pad.left} y={pad.top} width={cw} height={ch}/>
        </clipPath>
      </defs>

      {/* Zone fills */}
      <g clipPath="url(#chartClip)">
        <path d={aboveMaxPath} fill="rgba(224,85,69,0.10)" />
        <path d={appetitePath} fill="rgba(240,168,48,0.08)" />
        <path d={belowMinPath} fill="rgba(46,204,113,0.07)" />
      </g>

      {/* Grid */}
      {xTicks.map(v => (
        <g key={`x${v}`}>
          <line x1={sx(v)} y1={pad.top} x2={sx(v)} y2={pad.top + ch}
            stroke={C.panelBorder} strokeWidth="0.5" opacity="0.4" />
          <text x={sx(v)} y={pad.top + ch + 16} textAnchor="middle"
            fill={C.textMuted} fontSize="10">{(v * 100).toFixed(0)}%</text>
        </g>
      ))}
      {yTicks.map(nle => (
        <g key={`y${nle}`}>
          <line x1={pad.left} y1={sy(nle)} x2={pad.left + cw} y2={sy(nle)}
            stroke={C.panelBorder} strokeWidth="0.5" opacity="0.3" />
          <text x={pad.left - 8} y={sy(nle) + 4} textAnchor="end"
            fill={C.textMuted} fontSize="9">{fmtUSD(nle)}</text>
        </g>
      ))}

      {/* Appetite curves */}
      <g clipPath="url(#chartClip)">
        <path d={curvePath(maxCurve)} fill="none" stroke={C.danger} strokeWidth="2.5" opacity="0.85" />
        <path d={curvePath(minCurve)} fill="none" stroke={C.success} strokeWidth="2.5" opacity="0.85" />
      </g>

      {/* Axes */}
      <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + ch}
        stroke={C.panelBorder} strokeWidth="1.5" />
      <line x1={pad.left} y1={pad.top + ch} x2={pad.left + cw} y2={pad.top + ch}
        stroke={C.panelBorder} strokeWidth="1.5" />

      {/* Axis labels */}
      <text x={pad.left + cw / 2} y={H - 4} textAnchor="middle"
        fill={C.text} fontSize="11" fontWeight="600">VULNERABILITY →</text>
      <text x={14} y={pad.top + ch / 2} textAnchor="middle"
        fill={C.text} fontSize="11" fontWeight="600"
        transform={`rotate(-90, 14, ${pad.top + ch / 2})`}>SEVERITY (NLE $) →</text>

      {/* Curve labels */}
      <g clipPath="url(#chartClip)">
        <text x={sx(0.38) + 6} y={sy(maxCurve(0.38)) - 8}
          fill={C.danger} fontSize="9" fontWeight="700" opacity="0.9">MAX APPETITE</text>
        <text x={sx(0.38) + 6} y={sy(minCurve(0.38)) + 14}
          fill={C.success} fontSize="9" fontWeight="700" opacity="0.9">MIN APPETITE</text>
      </g>

      {/* Zone labels */}
      <g clipPath="url(#chartClip)">
        <text x={sx(0.48)} y={pad.top + 14} textAnchor="middle"
          fill={C.danger} fontSize="8.5" fontWeight="700" opacity="0.6">UNACCEPTABLE</text>
        <text x={sx(0.48)} y={sy(maxCurve(0.26)) + 16} textAnchor="middle"
          fill={C.warn} fontSize="8" opacity="0.55">APPETITE ZONE</text>
        <text x={sx(0.48)} y={pad.top + ch - 10} textAnchor="middle"
          fill={C.success} fontSize="8" opacity="0.55">ACCEPTABLE</text>
      </g>

      {/* Data points */}
      <g clipPath="url(#chartClip)">
        {items.map(([path, n], i) => {
          const v = n.vuln ?? 0;
          const nle = n.nle ?? 0;
          const a = n.assets ?? 1;
          if (v < vMin || v > vMax || nle < nleFloor || nle > nleCeil) return null;
          const r = 4 + Math.sqrt(a / maxAssets) * 10;
          const col = pointColor(v, nle);
          const isHov = hovered === i;
          const label = path[path.length - 1] ?? '';
          return (
            <g key={i}
              style={{ cursor: 'pointer' }}
              onClick={() => onDrill(path)}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}>
              <circle
                cx={sx(v)} cy={sy(nle)} r={isHov ? r + 2 : r}
                fill={col} fillOpacity={isHov ? 0.95 : 0.7}
                stroke={isHov ? '#fff' : col} strokeWidth={isHov ? 1.5 : 0.5}
                strokeOpacity={0.8}
                filter={isHov ? 'url(#glow2)' : undefined} />
              {isHov && (
                <>
                  <rect
                    x={Math.min(sx(v) + r + 4, W - 140)} y={sy(nle) - 30}
                    width={130} height={52} rx="4"
                    fill={C.bg} stroke={C.panelBorder} strokeWidth="1" opacity="0.97" />
                  <text x={Math.min(sx(v) + r + 8, W - 136)} y={sy(nle) - 18}
                    fill={C.heading} fontSize="9" fontWeight="700">{label}</text>
                  <text x={Math.min(sx(v) + r + 8, W - 136)} y={sy(nle) - 6}
                    fill={C.text} fontSize="8">
                    VUL: {(v * 100).toFixed(1)}%
                  </text>
                  <text x={Math.min(sx(v) + r + 8, W - 136)} y={sy(nle) + 6}
                    fill={C.text} fontSize="8">NLE: {fmtUSD(nle)}</text>
                  <text x={Math.min(sx(v) + r + 8, W - 136)} y={sy(nle) + 18}
                    fill={C.textMuted} fontSize="7.5">click to drill down</text>
                </>
              )}
            </g>
          );
        })}
      </g>

      {/* Legend */}
      <g transform={`translate(${pad.left}, ${H - 14})`}>
        {[
          { col: C.danger,  label: 'Unacceptable (above Max)' },
          { col: C.warn,    label: 'Appetite Zone' },
          { col: C.success, label: 'Acceptable (below Min)' },
        ].map((l, i) => (
          <g key={i} transform={`translate(${i * 160}, 0)`}>
            <circle cx={5} cy={0} r={4} fill={l.col} opacity="0.7" />
            <text x={13} y={4} fill={C.textMuted} fontSize="8">{l.label}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}
