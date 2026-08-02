'use client';
import { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { VULN_CATEGORIES, VULN_NORMAL, VULN_MINING, CAT_WEIGHTS, TIER_COLORS } from './data';

const C = {
  bg: '#0c141e', panelBorder: '#1c2e44',
  text: '#b0c4d8', heading: '#e4eef8', warn: '#f0a830',
  danger: '#e05545', accent: '#3b9eff', textMuted: '#567390',
};

interface Tooltip {
  label: string;
  type: 'category' | 'rec';
  value: string;
  tier?: string;
  connections: number;
  topLinks: string[];
}

export default function RecNetworkGraph({ sector }: { sector: 'normal' | 'mining' }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const recs = sector === 'mining' ? VULN_MINING : VULN_NORMAL;
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current!);
    svg.selectAll('*').remove();

    const W = 720, H = 520;
    const cx = W / 2, cy = H / 2, R = 210;
    svg.attr('viewBox', `0 0 ${W} ${H}`);

    interface CatNode {
      id: string; idx: number; label: string; tier: string;
      type: 'category'; weight: number; angle?: number; x?: number; y?: number;
    }
    interface RecNode {
      id: string; recIdx: number; label: string; type: 'rec';
      total: number; weights: number[]; angle?: number; x?: number; y?: number;
    }
    type AnyNode = CatNode | RecNode;

    const catEntries: CatNode[] = VULN_CATEGORIES.map((cat, i) => ({
      id: `cat_${i}`, idx: i, label: cat.name, tier: cat.tier, type: 'category',
      weight: CAT_WEIGHTS[i],
    }));
    const sigRecs = recs.filter(r => r.total > 5 && r.id !== 20);
    const recEntries: RecNode[] = sigRecs.map(r => ({
      id: `rec_${r.id}`, recIdx: r.id, label: r.title, type: 'rec',
      total: r.total, weights: r.w,
    }));

    const allNodes: AnyNode[] = [...catEntries, ...recEntries];
    const catArc = Math.PI * 0.55;
    const gap = 0.012;
    const recArc = Math.PI * 2 - catArc - gap * 4;
    const catStart = Math.PI * 0.5 + gap;

    allNodes.forEach((n, i) => {
      const angle = n.type === 'category'
        ? catStart + (i / catEntries.length) * catArc
        : catStart + catArc + gap * 2 + ((i - catEntries.length) / recEntries.length) * recArc;
      n.angle = angle;
      n.x = cx + R * Math.cos(angle);
      n.y = cy + R * Math.sin(angle);
    });

    interface Link { source: AnyNode; target: AnyNode; weight: number; id: string; }
    const links: Link[] = [];
    recEntries.forEach(rec => {
      VULN_CATEGORIES.forEach((_, ci) => {
        const w = rec.weights[ci];
        if (w >= 0.4) links.push({ source: rec, target: catEntries[ci], weight: w, id: `${rec.id}_${ci}` });
      });
    });

    const linkG = svg.append('g');
    const linkPaths = linkG.selectAll('path').data(links).join('path')
      .attr('d', (d: Link) => {
        const s = d.source, t = d.target;
        const cp1x = cx + (s.x! - cx) * 0.15;
        const cp1y = cy + (s.y! - cy) * 0.15;
        const cp2x = cx + (t.x! - cx) * 0.15;
        const cp2y = cy + (t.y! - cy) * 0.15;
        return `M${s.x},${s.y} C${cp1x},${cp1y} ${cp2x},${cp2y} ${t.x},${t.y}`;
      })
      .attr('fill', 'none')
      .attr('stroke', (d: Link) => d.weight >= 0.8 ? '#e05545' : d.weight >= 0.6 ? '#f0a830' : '#3b9eff')
      .attr('stroke-opacity', (d: Link) => 0.06 + d.weight * 0.12)
      .attr('stroke-width', (d: Link) => 0.4 + d.weight * 1.2);

    const nodeG = svg.append('g');
    const nodeSel = nodeG.selectAll('g').data(allNodes).join('g')
      .attr('transform', (d: AnyNode) => `translate(${d.x},${d.y})`)
      .attr('cursor', 'pointer');

    nodeSel.filter((d: AnyNode) => d.type === 'category').append('circle')
      .attr('r', (d: AnyNode) => 5 + (d as CatNode).weight * 0.8)
      .attr('fill', (d: AnyNode) => TIER_COLORS[(d as CatNode).tier])
      .attr('fill-opacity', 0.85)
      .attr('stroke', (d: AnyNode) => TIER_COLORS[(d as CatNode).tier])
      .attr('stroke-width', 1.5).attr('stroke-opacity', 0.4);

    nodeSel.filter((d: AnyNode) => d.type === 'rec').append('circle')
      .attr('r', (d: AnyNode) => 3 + (d as RecNode).total * 0.35)
      .attr('fill', (d: AnyNode) => (d as RecNode).total > 10 ? '#e05545' : (d as RecNode).total > 8 ? '#f0a830' : '#3b9eff')
      .attr('fill-opacity', 0.75).attr('stroke', '#fff').attr('stroke-width', 0.4).attr('stroke-opacity', 0.3);

    nodeSel.append('text')
      .text((d: AnyNode) => d.label)
      .attr('text-anchor', (d: AnyNode) => {
        const deg = ((d.angle ?? 0) * 180 / Math.PI) % 360;
        return (deg > 90 && deg < 270) ? 'end' : 'start';
      })
      .attr('dx', (d: AnyNode) => {
        const deg = ((d.angle ?? 0) * 180 / Math.PI) % 360;
        const r = d.type === 'category' ? 5 + (d as CatNode).weight * 0.8 : 3 + (d as RecNode).total * 0.35;
        return (deg > 90 && deg < 270) ? -(r + 5) : r + 5;
      })
      .attr('dy', '0.35em')
      .attr('fill', (d: AnyNode) => d.type === 'category' ? TIER_COLORS[(d as CatNode).tier] : '#8aa4b8')
      .attr('font-size', (d: AnyNode) => d.type === 'category' ? '8.5' : '7')
      .attr('font-weight', (d: AnyNode) => d.type === 'category' ? '700' : '400')
      .style('pointer-events', 'none');

    nodeSel.on('mouseover', function(event: MouseEvent, d: AnyNode) {
      const connLinks = links.filter(l => l.source.id === d.id || l.target.id === d.id);
      const connected = new Set([d.id, ...connLinks.map(l => l.source.id), ...connLinks.map(l => l.target.id)]);
      nodeSel.attr('opacity', (n: AnyNode) => connected.has(n.id) ? 1 : 0.08);
      linkPaths
        .attr('stroke-opacity', (l: Link) => (l.source.id === d.id || l.target.id === d.id) ? 0.7 : 0.02)
        .attr('stroke-width', (l: Link) => (l.source.id === d.id || l.target.id === d.id) ? 1.5 + l.weight * 2 : 0.3);
      d3.select(this).select('circle').attr('stroke', '#fff').attr('stroke-width', 2.5).attr('stroke-opacity', 1);
      setTooltip({
        label: d.label,
        type: d.type as 'category' | 'rec',
        value: d.type === 'category' ? `Weight: ${(d as CatNode).weight}%` : `Impact: ${(d as RecNode).total}`,
        tier: d.type === 'category' ? (d as CatNode).tier : undefined,
        connections: connLinks.length,
        topLinks: connLinks.sort((a, b) => b.weight - a.weight).slice(0, 5)
          .map(l => `${l.source.id === d.id ? l.target.label : l.source.label} (${l.weight})`),
      });
    }).on('mouseout', function() {
      nodeSel.attr('opacity', 1);
      linkPaths
        .attr('stroke-opacity', (l: Link) => 0.06 + l.weight * 0.12)
        .attr('stroke-width', (l: Link) => 0.4 + l.weight * 1.2);
      d3.select(this).select('circle')
        .attr('stroke', (n: unknown) => (n as AnyNode).type === 'category' ? TIER_COLORS[((n as AnyNode) as CatNode).tier] : '#fff')
        .attr('stroke-width', (n: unknown) => (n as AnyNode).type === 'category' ? 1.5 : 0.4)
        .attr('stroke-opacity', (n: unknown) => (n as AnyNode).type === 'category' ? 0.4 : 0.3);
      setTooltip(null);
    });

    svg.append('text').attr('x', cx).attr('y', cy - 6).attr('text-anchor', 'middle')
      .attr('fill', '#567390').attr('font-size', '9').attr('font-weight', '600')
      .text(`${sigRecs.length} Recommendations`);
    svg.append('text').attr('x', cx).attr('y', cy + 6).attr('text-anchor', 'middle')
      .attr('fill', '#567390').attr('font-size', '9').text(`${VULN_CATEGORIES.length} Categories`);
    svg.append('text').attr('x', cx).attr('y', cy + 18).attr('text-anchor', 'middle')
      .attr('fill', '#567390').attr('font-size', '8').attr('opacity', '0.6')
      .text(`${links.length} connections (w ≥ 0.4)`);
  }, [recs, sector]);

  return (
    <div style={{ position: 'relative' }}>
      <svg ref={svgRef} style={{ width: '100%', display: 'block' }} />
      {tooltip && (
        <div style={{
          position: 'absolute', top: 8, right: 8, background: C.bg,
          border: `1px solid ${C.panelBorder}`, borderRadius: 6,
          padding: '10px 14px', fontSize: 10, pointerEvents: 'none', maxWidth: 200,
        }}>
          <div style={{ color: C.heading, fontWeight: 700, marginBottom: 3 }}>{tooltip.label}</div>
          <div style={{ color: C.text, marginBottom: 2 }}>
            {tooltip.type === 'category' ? `Category · ${tooltip.tier} tier` : 'Recommendation title'}
          </div>
          <div style={{ color: C.warn, marginBottom: 4 }}>{tooltip.value} · {tooltip.connections} links</div>
          {tooltip.topLinks.length > 0 && (
            <div style={{ borderTop: `1px solid ${C.panelBorder}`, paddingTop: 4 }}>
              <div style={{ color: C.textMuted, fontSize: 8, marginBottom: 2 }}>TOP CONNECTIONS:</div>
              {tooltip.topLinks.map((t, i) => (
                <div key={i} style={{ color: C.text, fontSize: 8.5, lineHeight: '14px' }}>{t}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
