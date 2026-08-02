-- Christobal Platform — Neon PostgreSQL Schema
-- Run this in the Neon SQL Editor or via psql

-- ── Users ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name          VARCHAR(255),
  role          VARCHAR(50)  DEFAULT 'viewer',  -- 'admin', 'engineer', 'viewer'
  client_id     INTEGER,
  last_login    TIMESTAMP,
  created_at    TIMESTAMP    DEFAULT NOW()
);

-- ── Clients (companies) ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS clients (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  sector     VARCHAR(100),  -- 'steel', 'mining', 'energy', etc.
  created_at TIMESTAMP DEFAULT NOW()
);

-- ── Sites (client-uploaded asset data) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS sites (
  id                     SERIAL PRIMARY KEY,
  client_id              INTEGER REFERENCES clients(id) ON DELETE CASCADE,
  plant_code             VARCHAR(50),
  name                   VARCHAR(200) NOT NULL,
  company                VARCHAR(200),
  division               VARCHAR(100),
  country                VARCHAR(100),
  latitude               DECIMAL(10,6),
  longitude              DECIMAL(10,6),
  assets                 DECIMAL(18,2),   -- replacement value $M
  capex                  DECIMAL(18,2),   -- capital expenditure $M
  opex                   DECIMAL(18,2),   -- operating expenditure $M
  risk_score             DECIMAL(5,2),    -- 1-5
  condition_score        DECIMAL(5,2),    -- 0-100%
  co2_tonnes             DECIMAL(18,2),
  energy_gwh             DECIMAL(18,2),
  water_ml               DECIMAL(18,2),
  vulnerability          DECIMAL(9,4),    -- 0.0000 – 1.0000 (from formula)
  nle                    DECIMAL(18,2),   -- Normal Loss Expectancy ($)
  pml                    DECIMAL(18,2),   -- Probable Maximum Loss ($)
  hera                   DECIMAL(9,2),    -- HERA index
  iso_risk_grade         VARCHAR(10),     -- A, B, C, D, E
  tool_type              VARCHAR(20) DEFAULT 'normal',  -- 'normal' or 'mining'
  survey_year            INTEGER,
  is_active              BOOLEAN DEFAULT TRUE,
  created_at             TIMESTAMP DEFAULT NOW(),
  updated_at             TIMESTAMP DEFAULT NOW()
);

-- ── Survey ratings (uploaded raw data for Vuln formula) ────────────────────
CREATE TABLE IF NOT EXISTS survey_ratings (
  id                  SERIAL PRIMARY KEY,
  site_id             INTEGER REFERENCES sites(id) ON DELETE CASCADE,
  survey_year         INTEGER NOT NULL,
  rating_category     VARCHAR(100) NOT NULL,  -- e.g. 'Asset Safety Infra.'
  rating_key          VARCHAR(10),            -- e.g. 'ASI'
  rating_value        DECIMAL(5,2),           -- raw rating
  max_rating          DECIMAL(5,2),           -- maximum possible
  frequency           DECIMAL(5,2),           -- frequency weight
  time_to_impact      DECIMAL(5,2),           -- time-to-impact weight
  created_at          TIMESTAMP DEFAULT NOW()
);

-- ── Indexes ────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_sites_client  ON sites(client_id);
CREATE INDEX IF NOT EXISTS idx_ratings_site  ON survey_ratings(site_id);
CREATE INDEX IF NOT EXISTS idx_users_email   ON users(email);

-- ── Seed: default admin user ───────────────────────────────────────────────
-- Password: Christobal2024!
-- Generate hash: node -e "const b=require('bcryptjs'); b.hash('Christobal2024!',12).then(h=>console.log(h))"
-- Then replace the placeholder below with the generated hash before running.
--
-- INSERT INTO users (email, password_hash, name, role)
-- VALUES ('admin@christobal.com', '$2a$12$REPLACE_WITH_ACTUAL_HASH', 'Admin', 'admin')
-- ON CONFLICT (email) DO NOTHING;

-- ── Seed: demo client ─────────────────────────────────────────────────────
-- INSERT INTO clients (name, sector) VALUES ('BlueCircle Group', 'steel') ON CONFLICT DO NOTHING;
