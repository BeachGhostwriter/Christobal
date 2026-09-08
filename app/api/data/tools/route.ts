import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const tools = await sql`
      SELECT id, process_line_code, plant_code, tool_label, tool_category, country, site_id,
             design_tonnes, rav_tool_type_id
      FROM tools
      ORDER BY country, plant_code, process_line_code
    `;
    return NextResponse.json({ tools });
  } catch (err) {
    console.error('Tools query error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
