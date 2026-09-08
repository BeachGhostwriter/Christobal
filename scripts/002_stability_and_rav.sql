-- Christobal Platform — Stability Index + Asset Value Calculation (RAV) schema
-- Run this in the Neon SQL Editor or via psql, after scripts/setup-db.sql

-- ── Tools (equipment / process lines, linked to sites where a match exists) ─
CREATE TABLE IF NOT EXISTS tools (
  id                  SERIAL PRIMARY KEY,
  site_id             INTEGER REFERENCES sites(id) ON DELETE SET NULL,
  process_line_code   VARCHAR(50) UNIQUE NOT NULL,   -- e.g. 'ANN_BF01'
  plant_code          VARCHAR(50),                   -- e.g. 'ANN'
  country             VARCHAR(100),
  tool_label          VARCHAR(200),                  -- e.g. 'Blast Furnace'
  tool_category       VARCHAR(20) DEFAULT 'normal',  -- 'normal' or 'mining'
  design_tonnes       DECIMAL(18,2),
  rav_tool_type_id    INTEGER,                       -- FK added below (table defined later)
  is_active           BOOLEAN DEFAULT TRUE,
  created_at          TIMESTAMP DEFAULT NOW()
);

-- ── Stability index monthly readings (raw inputs only; index computed at query time) ──
CREATE TABLE IF NOT EXISTS stability_index_readings (
  id                      SERIAL PRIMARY KEY,
  tool_id                 INTEGER REFERENCES tools(id) ON DELETE CASCADE,
  month_code              CHAR(7) NOT NULL,   -- 'YYYY-MM'
  country                 VARCHAR(100),
  output                  DECIMAL(18,4),
  calendar_time_hours     DECIMAL(12,4),
  planned_downtime_hours  DECIMAL(12,4),
  unplanned_downtime_hours DECIMAL(12,4),
  availability_ratio      DECIMAL(9,6),  -- available_time / calendar_time
  utilization_rate        DECIMAL(9,6),  -- productive_time / calendar_time
  source                  VARCHAR(100) DEFAULT 'GTB import',
  created_at              TIMESTAMP DEFAULT NOW(),
  UNIQUE(tool_id, month_code)
);

-- ── RAV tool types (columns of the Power Law estimation tables) ───────────
CREATE TABLE IF NOT EXISTS rav_tool_types (
  id           SERIAL PRIMARY KEY,
  category     VARCHAR(20) NOT NULL,   -- 'industrial' or 'mining'
  key          VARCHAR(100) NOT NULL,
  label        VARCHAR(200) NOT NULL,
  source_file  VARCHAR(200),
  UNIQUE(category, key)
);

-- ── RAV curve points (Design Tonnes -> Value, per tool type) ──────────────
CREATE TABLE IF NOT EXISTS rav_curve_points (
  id                SERIAL PRIMARY KEY,
  rav_tool_type_id  INTEGER REFERENCES rav_tool_types(id) ON DELETE CASCADE,
  design_tonnes     DECIMAL(18,2) NOT NULL,
  value_eur         DECIMAL(18,2) NOT NULL,
  inflation_index   DECIMAL(9,4) DEFAULT 1.0,
  UNIQUE(rav_tool_type_id, design_tonnes)
);

ALTER TABLE tools
  ADD CONSTRAINT fk_tools_rav_tool_type
  FOREIGN KEY (rav_tool_type_id) REFERENCES rav_tool_types(id) ON DELETE SET NULL;

-- ── RAV verification snapshots (computed estimate vs. sites.assets) ───────
CREATE TABLE IF NOT EXISTS tool_rav_estimates (
  id                     SERIAL PRIMARY KEY,
  tool_id                INTEGER REFERENCES tools(id) ON DELETE CASCADE,
  rav_tool_type_id       INTEGER REFERENCES rav_tool_types(id),
  design_tonnes          DECIMAL(18,2),
  computed_value_eur     DECIMAL(18,2),
  inflation_index_used   DECIMAL(9,4),
  computed_at            TIMESTAMP DEFAULT NOW(),
  notes                  TEXT
);

-- ── Indexes ────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_tools_site           ON tools(site_id);
CREATE INDEX IF NOT EXISTS idx_tools_rav_type        ON tools(rav_tool_type_id);
CREATE INDEX IF NOT EXISTS idx_stability_tool        ON stability_index_readings(tool_id);
CREATE INDEX IF NOT EXISTS idx_stability_month       ON stability_index_readings(month_code);
CREATE INDEX IF NOT EXISTS idx_rav_curve_tool_type   ON rav_curve_points(rav_tool_type_id);
CREATE INDEX IF NOT EXISTS idx_rav_estimates_tool    ON tool_rav_estimates(tool_id);
