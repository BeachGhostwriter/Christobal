import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

// Returns the RAV tool types (one per Power Law estimation table column) and, for
// each, its design-tonnes -> value curve plus any Christobal tools assigned to it
// (for the verification comparison against sites.assets).
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category'); // 'industrial' | 'mining' | null (both)

    const toolTypes = await sql`
      SELECT id, category, key, label, source_file
      FROM rav_tool_types
      WHERE (${category}::text IS NULL OR category = ${category}::text)
      ORDER BY category, label
    `;

    const curvePoints = await sql`
      SELECT rav_tool_type_id, design_tonnes, value_eur, inflation_index
      FROM rav_curve_points
      ORDER BY rav_tool_type_id, design_tonnes
    `;

    const assignedTools = await sql`
      SELECT
        t.id AS tool_id, t.process_line_code, t.tool_label, t.plant_code, t.country,
        t.design_tonnes, t.rav_tool_type_id, t.site_id,
        s.name AS site_name, s.assets AS site_assets
      FROM tools t
      LEFT JOIN sites s ON s.id = t.site_id
      WHERE t.rav_tool_type_id IS NOT NULL
    `;

    return NextResponse.json({ toolTypes, curvePoints, assignedTools });
  } catch (err) {
    console.error('RAV query error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Records a verification snapshot: given a rav_tool_type_id + design_tonnes (and
// optionally a tool_id to assign it to), interpolate the curve server-side, store
// the computed value, and return it. Interpolation is linear between the two
// nearest Design Tonnes rows in the curve, matching the Power Law estimation table.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const ravToolTypeId = Number(body.ravToolTypeId);
    const designTonnes = Number(body.designTonnes);
    const toolId = body.toolId ? Number(body.toolId) : null;

    if (!ravToolTypeId || !designTonnes || designTonnes <= 0) {
      return NextResponse.json({ error: 'ravToolTypeId and a positive designTonnes are required' }, { status: 400 });
    }

    const points = await sql`
      SELECT design_tonnes, value_eur, inflation_index
      FROM rav_curve_points
      WHERE rav_tool_type_id = ${ravToolTypeId}
      ORDER BY design_tonnes
    `;

    if (points.length === 0) {
      return NextResponse.json({ error: 'No curve data for this tool type' }, { status: 404 });
    }

    const computed = interpolate(points as CurvePoint[], designTonnes);
    if (computed === null) {
      return NextResponse.json({ error: 'design_tonnes is outside the curve range' }, { status: 400 });
    }

    if (toolId) {
      await sql`
        UPDATE tools SET rav_tool_type_id = ${ravToolTypeId}, design_tonnes = ${designTonnes}
        WHERE id = ${toolId}
      `;
    }

    const [row] = await sql`
      INSERT INTO tool_rav_estimates (tool_id, rav_tool_type_id, design_tonnes, computed_value_eur, inflation_index_used, notes)
      VALUES (${toolId}, ${ravToolTypeId}, ${designTonnes}, ${computed.valueEur}, ${computed.inflationIndex}, 'Power Law interpolation verification')
      RETURNING id, computed_at
    `;

    return NextResponse.json({
      estimateId: row.id,
      computedAt: row.computed_at,
      valueEur: computed.valueEur,
      inflationIndexUsed: computed.inflationIndex,
    });
  } catch (err) {
    console.error('RAV compute error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

interface CurvePoint {
  design_tonnes: string | number;
  value_eur: string | number;
  inflation_index: string | number;
}

function interpolate(points: CurvePoint[], designTonnes: number): { valueEur: number; inflationIndex: number } | null {
  const sorted = points
    .map(p => ({ x: Number(p.design_tonnes), y: Number(p.value_eur), infl: Number(p.inflation_index) }))
    .sort((a, b) => a.x - b.x);

  if (designTonnes < sorted[0].x || designTonnes > sorted[sorted.length - 1].x) return null;

  let lo = sorted[0];
  let hi = sorted[sorted.length - 1];
  for (let i = 0; i < sorted.length - 1; i++) {
    if (designTonnes >= sorted[i].x && designTonnes <= sorted[i + 1].x) {
      lo = sorted[i];
      hi = sorted[i + 1];
      break;
    }
  }

  if (lo.x === hi.x) return { valueEur: lo.y, inflationIndex: lo.infl };

  const t = (designTonnes - lo.x) / (hi.x - lo.x);
  const valueEur = lo.y + t * (hi.y - lo.y);
  const inflationIndex = lo.infl + t * (hi.infl - lo.infl);
  return { valueEur, inflationIndex };
}
