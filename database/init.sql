-- Grado ni Yano (USeP GWA Calculator) - PostgreSQL Schema
-- ICE 415 Cloud Computing Final Project

CREATE TABLE IF NOT EXISTS colleges (
  id SERIAL PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL UNIQUE,
  campus VARCHAR(100) NOT NULL,
  programs_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programs (
  id SERIAL PRIMARY KEY,
  college_id INTEGER NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  curriculum_status VARCHAR(20) NOT NULL DEFAULT 'complete' CHECK (curriculum_status IN ('complete', 'manual_only')),
  prospectus_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (college_id, name)
);

CREATE TABLE IF NOT EXISTS terms (
  id SERIAL PRIMARY KEY,
  program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE (program_id, name)
);

CREATE TABLE IF NOT EXISTS subjects (
  id SERIAL PRIMARY KEY,
  term_id INTEGER NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  subject_key VARCHAR(80) NOT NULL,
  code VARCHAR(60) NOT NULL,
  title VARCHAR(255) NOT NULL,
  units NUMERIC(4, 2) NOT NULL DEFAULT 3.00,
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE (term_id, subject_key)
);

CREATE TABLE IF NOT EXISTS gwa_records (
  id SERIAL PRIMARY KEY,
  student_name VARCHAR(150) NOT NULL DEFAULT 'Anonymous USePian',
  first_name VARCHAR(80),
  middle_name VARCHAR(60),
  last_name VARCHAR(80),
  campus VARCHAR(100),
  college_name VARCHAR(200),
  program_name VARCHAR(255),
  term_name VARCHAR(120),
  gwa NUMERIC(6, 4) NOT NULL,
  total_units NUMERIC(6, 2) NOT NULL,
  total_weighted_points NUMERIC(8, 2) NOT NULL,
  remarks VARCHAR(20) NOT NULL,
  honor_status VARCHAR(60),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE gwa_records ADD COLUMN IF NOT EXISTS first_name VARCHAR(80);
ALTER TABLE gwa_records ADD COLUMN IF NOT EXISTS middle_name VARCHAR(60);
ALTER TABLE gwa_records ADD COLUMN IF NOT EXISTS last_name VARCHAR(80);

CREATE TABLE IF NOT EXISTS gwa_record_items (
  id SERIAL PRIMARY KEY,
  record_id INTEGER NOT NULL REFERENCES gwa_records(id) ON DELETE CASCADE,
  subject_code VARCHAR(60) NOT NULL,
  subject_title VARCHAR(255),
  units NUMERIC(4, 2) NOT NULL,
  grade VARCHAR(10) NOT NULL,
  weighted_points NUMERIC(6, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_programs_college_id ON programs(college_id);
CREATE INDEX IF NOT EXISTS idx_terms_program_id ON terms(program_id);
CREATE INDEX IF NOT EXISTS idx_subjects_term_id ON subjects(term_id);
CREATE INDEX IF NOT EXISTS idx_gwa_records_student ON gwa_records(LOWER(student_name));
CREATE INDEX IF NOT EXISTS idx_gwa_record_items_record ON gwa_record_items(record_id);
