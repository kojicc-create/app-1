-- Enums
CREATE TYPE client_status AS ENUM ('active', 'inactive');
CREATE TYPE project_status AS ENUM ('completed', 'not_completed');
CREATE TYPE task_status AS ENUM ('open', 'in_progress', 'on_hold', 'completed');
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high');

-- Clients
CREATE TABLE clients (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  email       text,
  website     text,
  status      client_status NOT NULL DEFAULT 'active',
  notes       text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Projects
CREATE TABLE projects (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id   uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  name        text NOT NULL,
  description text,
  budget      numeric(12, 2),
  status      project_status NOT NULL DEFAULT 'not_completed',
  start_date  date,
  end_date    date,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT projects_dates_check CHECK (
    end_date IS NULL OR start_date IS NULL OR end_date >= start_date
  )
);

-- Tasks
CREATE TABLE tasks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name        text NOT NULL,
  description text,
  status      task_status NOT NULL DEFAULT 'open',
  priority    task_priority NOT NULL DEFAULT 'medium',
  start_date  date,
  end_date    date,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tasks_dates_check CHECK (
    end_date IS NULL OR start_date IS NULL OR end_date >= start_date
  )
);

-- Indexes
CREATE INDEX projects_client_id_idx ON projects(client_id);
CREATE INDEX projects_status_idx ON projects(status);
CREATE INDEX tasks_project_id_idx ON tasks(project_id);
CREATE INDEX tasks_status_idx ON tasks(status);
CREATE INDEX tasks_priority_idx ON tasks(priority);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Dashboard view for homepage table
CREATE VIEW client_dashboard AS
SELECT
  c.id,
  c.name,
  c.email,
  c.status,
  c.created_at,
  COUNT(p.id)::int AS project_count,
  COALESCE(SUM(p.budget), 0)::numeric(12, 2) AS total_budget
FROM clients c
LEFT JOIN projects p ON p.client_id = c.id
GROUP BY c.id;

-- Row Level Security
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
