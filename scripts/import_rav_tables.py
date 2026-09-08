"""
One-time import of the Power Law replacement-value estimation tables into Neon.

Source: NAS data/use data/PowerLaw-Replacement values AM 2008 estimation table
        version August 2008.xls (industrial tools) and
        NAS data/use data/PowerLaw-Replacement values AM 2009 mining.xls (mining tools)

Reads the 'Clements(Power)' sheet of each file: rows = Design Tonnes, columns = tool
type, cell = estimated replacement value in k EUR at the row's inflation index (1.0
in both source files). Populates rav_tool_types + rav_curve_points.

Requires: pip install xlrd psycopg2-binary
Usage:    DATABASE_URL=... python scripts/import_rav_tables.py
"""
import os
import re
import sys
import xlrd
import psycopg2
from psycopg2.extras import execute_values

DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    # fall back to .env.local for local runs
    env_path = os.path.join(os.path.dirname(__file__), "..", ".env.local")
    if os.path.exists(env_path):
        for line in open(env_path, encoding="utf-8"):
            m = re.match(r'DATABASE_URL="?([^"\n]+)"?', line.strip())
            if m:
                DATABASE_URL = m.group(1)
                break
if not DATABASE_URL:
    sys.exit("DATABASE_URL not set")

SOURCES = [
    {
        "category": "industrial",
        "file": r"C:\Users\Adria\OneDrive - AT-IPIC\Projects\Christobal\NAS data\use data\PowerLaw-Replacement values AM 2008 estimation table version August 2008.xls",
        "source_file": "PowerLaw-Replacement values AM 2008 estimation table version August 2008.xls",
    },
    {
        "category": "mining",
        "file": r"C:\Users\Adria\OneDrive - AT-IPIC\Projects\Christobal\NAS data\use data\PowerLaw-Replacement values AM 2009 mining.xls",
        "source_file": "PowerLaw-Replacement values AM 2009 mining.xls",
    },
]

HEADER_ROW = 3
FIRST_DATA_ROW = 4


def slugify(label: str) -> str:
    label = label.replace("\x80", "EUR")
    key = re.sub(r"[^a-z0-9]+", "_", label.lower()).strip("_")
    return key or "col"


def clean_label(label: str) -> str:
    return label.replace("\x80", "\u20ac").strip()


def main():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    total_types = 0
    total_points = 0

    for src in SOURCES:
        wb = xlrd.open_workbook(src["file"])
        sh = wb.sheet_by_name("Clements(Power)")
        inflation_index = sh.cell_value(1, 1) or 1.0

        headers = [sh.cell_value(HEADER_ROW, c) for c in range(sh.ncols)]

        col_to_type_id = {}
        for c, header in enumerate(headers):
            if c == 0:
                continue  # Design Tonnes column
            if not isinstance(header, str) or not header.strip():
                continue  # skip empty / numeric-garbage columns
            key = slugify(header)
            label = clean_label(header)
            cur.execute(
                """
                INSERT INTO rav_tool_types (category, key, label, source_file)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (category, key) DO UPDATE SET label = EXCLUDED.label
                RETURNING id
                """,
                (src["category"], key, label, src["source_file"]),
            )
            type_id = cur.fetchone()[0]
            col_to_type_id[c] = type_id
            total_types += 1

        # Downsample rows (curve is smooth Power Law; every 10th step, ~5000t apart, is plenty
        # for interpolation) to keep the import fast and the table a sane size.
        STEP = 10
        rows_to_take = sorted(set(range(FIRST_DATA_ROW, sh.nrows, STEP)) | {sh.nrows - 1})

        batch = []
        for r in rows_to_take:
            design_tonnes = sh.cell_value(r, 0)
            if not isinstance(design_tonnes, (int, float)) or design_tonnes <= 0:
                continue
            for c, type_id in col_to_type_id.items():
                value = sh.cell_value(r, c)
                if not isinstance(value, (int, float)) or value <= 0:
                    continue
                batch.append((type_id, design_tonnes, value, inflation_index))

        execute_values(
            cur,
            """
            INSERT INTO rav_curve_points (rav_tool_type_id, design_tonnes, value_eur, inflation_index)
            VALUES %s
            ON CONFLICT (rav_tool_type_id, design_tonnes) DO UPDATE SET value_eur = EXCLUDED.value_eur
            """,
            batch,
        )
        total_points += len(batch)
        conn.commit()
        print(f"{src['category']}: {len(col_to_type_id)} tool types imported")

    cur.close()
    conn.close()
    print(f"Done. {total_types} tool-type upserts, {total_points} curve-point upserts.")


if __name__ == "__main__":
    main()
