"""
One-time import of GTB stability/reliability source data into Neon.

Source: NAS data/use data/Combined Output Report4 test.xls
Sheets: Output, TCT (Total Calendar Time), Planned (downtime), Unplanned (downtime),
        joined on (Process Line Code, Month Code).

Populates tools (one row per Process Line Code seen) and stability_index_readings
with the raw monthly inputs. The reliability index itself is computed at query time
(see app/api/data/stability-index/route.ts) from availability_ratio / utilization_rate,
per the formula in NAS data/Stability Index.docx:
  available_time   = calendar_time - planned_downtime
  productive_time   = calendar_time - planned_downtime - unplanned_downtime
  availability_ratio = available_time / calendar_time
  utilization_rate    = productive_time / calendar_time

Requires: pip install xlrd psycopg2-binary
Usage:    DATABASE_URL=... python scripts/import_stability_data.py
"""
import os
import re
import sys
from collections import defaultdict

import xlrd
import psycopg2
from psycopg2.extras import execute_values

DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    env_path = os.path.join(os.path.dirname(__file__), "..", ".env.local")
    if os.path.exists(env_path):
        for line in open(env_path, encoding="utf-8"):
            m = re.match(r'DATABASE_URL="?([^"\n]+)"?', line.strip())
            if m:
                DATABASE_URL = m.group(1)
                break
if not DATABASE_URL:
    sys.exit("DATABASE_URL not set")

SOURCE_FILE = r"C:\Users\Adria\OneDrive - AT-IPIC\Projects\Christobal\NAS data\use data\Combined Output Report4 test.xls"

# sheet name -> header row index (data starts on the next row)
SHEETS = {
    "Output": 3,
    "TCT": 2,
    "Planned": 2,
    "Unplanned": 2,
}
# column indices (shared layout: Country, Month Code, Amount, KPI Code, KPI Name, Process Line Code, Plant Code)
COL_COUNTRY, COL_MONTH, COL_AMOUNT, COL_PROCESS_LINE, COL_PLANT = 1, 2, 3, 6, 7


def load_sheet(wb, name, header_row):
    sh = wb.sheet_by_name(name)
    values = defaultdict(float)
    meta = {}
    for r in range(header_row + 1, sh.nrows):
        process_line = sh.cell_value(r, COL_PROCESS_LINE)
        month = sh.cell_value(r, COL_MONTH)
        if not process_line or not month:
            continue
        amount = sh.cell_value(r, COL_AMOUNT)
        if not isinstance(amount, (int, float)):
            continue
        key = (str(process_line).strip(), str(month).strip())
        values[key] += amount
        meta[key] = (sh.cell_value(r, COL_PLANT), sh.cell_value(r, COL_COUNTRY))
    return values, meta


def infer_tool_label(process_line_code: str) -> str:
    code = process_line_code.upper()
    if "_BF" in code:
        return "Blast Furnace"
    if "_BOF" in code:
        return "Basic Oxygen Furnace"
    if "_CB" in code or "_CC" in code:
        return "Continuous Casting"
    if "_EAF" in code:
        return "Electric Arc Furnace"
    return process_line_code


def main():
    wb = xlrd.open_workbook(SOURCE_FILE)

    output, output_meta = load_sheet(wb, "Output", SHEETS["Output"])
    tct, _ = load_sheet(wb, "TCT", SHEETS["TCT"])
    planned, _ = load_sheet(wb, "Planned", SHEETS["Planned"])
    unplanned, _ = load_sheet(wb, "Unplanned", SHEETS["Unplanned"])

    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    tool_ids = {}
    process_lines = sorted({k[0] for k in output.keys()})
    for process_line in process_lines:
        plant_code, country = next(
            (m for k, m in output_meta.items() if k[0] == process_line), (None, None)
        )
        cur.execute(
            """
            INSERT INTO tools (process_line_code, plant_code, country, tool_label, tool_category)
            VALUES (%s, %s, %s, %s, 'normal')
            ON CONFLICT (process_line_code) DO UPDATE SET plant_code = EXCLUDED.plant_code
            RETURNING id
            """,
            (process_line, plant_code, country, infer_tool_label(process_line)),
        )
        tool_ids[process_line] = cur.fetchone()[0]

    # best-effort link to an existing site by matching plant_code prefix/suffix
    cur.execute("SELECT id, plant_code FROM sites WHERE plant_code IS NOT NULL")
    site_by_plant_code = {row[1]: row[0] for row in cur.fetchall()}
    if site_by_plant_code:
        for process_line, tool_id in tool_ids.items():
            plant_code, _ = next(
                (m for k, m in output_meta.items() if k[0] == process_line), (None, None)
            )
            site_id = site_by_plant_code.get(plant_code)
            if site_id:
                cur.execute("UPDATE tools SET site_id = %s WHERE id = %s", (site_id, tool_id))
    conn.commit()

    batch = []
    skipped_missing_time = 0
    for key, out_amount in output.items():
        process_line, month = key
        calendar_time = tct.get(key)
        if not calendar_time:
            skipped_missing_time += 1
            continue
        planned_dt = planned.get(key, 0.0)
        unplanned_dt = unplanned.get(key, 0.0)
        available_time = calendar_time - planned_dt
        productive_time = calendar_time - planned_dt - unplanned_dt
        availability_ratio = available_time / calendar_time if calendar_time else None
        utilization_rate = productive_time / calendar_time if calendar_time else None
        _, country = output_meta.get(key, (None, None))

        month_code = month[:7] if len(month) >= 7 else month
        batch.append(
            (
                tool_ids[process_line],
                month_code,
                country,
                out_amount,
                calendar_time,
                planned_dt,
                unplanned_dt,
                availability_ratio,
                utilization_rate,
            )
        )

    execute_values(
        cur,
        """
        INSERT INTO stability_index_readings
          (tool_id, month_code, country, output, calendar_time_hours,
           planned_downtime_hours, unplanned_downtime_hours, availability_ratio, utilization_rate)
        VALUES %s
        ON CONFLICT (tool_id, month_code) DO UPDATE SET
          output = EXCLUDED.output,
          calendar_time_hours = EXCLUDED.calendar_time_hours,
          planned_downtime_hours = EXCLUDED.planned_downtime_hours,
          unplanned_downtime_hours = EXCLUDED.unplanned_downtime_hours,
          availability_ratio = EXCLUDED.availability_ratio,
          utilization_rate = EXCLUDED.utilization_rate
        """,
        batch,
    )
    conn.commit()

    print(f"Tools upserted: {len(tool_ids)}")
    print(f"Readings upserted: {len(batch)} (skipped {skipped_missing_time} with no matching calendar-time row)")

    cur.close()
    conn.close()


if __name__ == "__main__":
    main()
