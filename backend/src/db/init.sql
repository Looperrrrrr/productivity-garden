-- Esquema inicial para Productivity Garden
-- Ejecutar: psql $DATABASE_URL -f src/db/init.sql

CREATE TABLE IF NOT EXISTS completed_tasks (
  id            SERIAL PRIMARY KEY,
  task_id       INTEGER NOT NULL,
  title         TEXT NOT NULL,
  seeds_earned  INTEGER NOT NULL DEFAULT 10,
  completed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_completed_tasks_completed_at
  ON completed_tasks (completed_at DESC);
