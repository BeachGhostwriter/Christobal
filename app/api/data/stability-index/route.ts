import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

// Reliability index formula (NAS data/Stability Index.docx, "Formula for Tool Reliability"):
//   adjusted_output_i   = 100 * output_i / utilization_rate_i
//   max_adjusted_output = MAX(adjusted_output_i) over all months for the tool
//   reliability_index_i = (output_i / availability_ratio_i * 100) / max_adjusted_output
// Computed at query time via window functions so it never drifts from the raw imported inputs.
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const toolId = searchParams.get('toolId');
    const country = searchParams.get('country');

    const rows = await sql`
      WITH r AS (
        SELECT
          t.id AS tool_id,
          t.process_line_code,
          t.plant_code,
          t.tool_label,
          t.country,
          t.site_id,
          rd.month_code,
          rd.output,
          rd.calendar_time_hours,
          rd.planned_downtime_hours,
          rd.unplanned_downtime_hours,
          rd.availability_ratio,
          rd.utilization_rate,
          (rd.output / NULLIF(rd.availability_ratio, 0) * 100) AS numerator,
          (100 * rd.output / NULLIF(rd.utilization_rate, 0)) AS adjusted_output
        FROM stability_index_readings rd
        JOIN tools t ON t.id = rd.tool_id
        WHERE (${toolId}::int IS NULL OR t.id = ${toolId}::int)
          AND (${country}::text IS NULL OR t.country = ${country}::text)
      ),
      m AS (
        SELECT tool_id, MAX(adjusted_output) AS max_adjusted_output
        FROM r
        GROUP BY tool_id
      )
      SELECT
        r.tool_id,
        r.process_line_code,
        r.plant_code,
        r.tool_label,
        r.country,
        r.site_id,
        r.month_code,
        r.output,
        r.calendar_time_hours,
        r.planned_downtime_hours,
        r.unplanned_downtime_hours,
        r.availability_ratio,
        r.utilization_rate,
        m.max_adjusted_output,
        CASE WHEN m.max_adjusted_output > 0
          THEN r.numerator / m.max_adjusted_output
          ELSE NULL
        END AS reliability_index
      FROM r
      JOIN m ON m.tool_id = r.tool_id
      ORDER BY r.process_line_code, r.month_code
    `;

    return NextResponse.json({ readings: rows });
  } catch (err) {
    console.error('Stability index query error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
