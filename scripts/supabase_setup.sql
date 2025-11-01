-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Enums
CREATE TYPE role_enum AS ENUM ('admin','leader','staff','pending');
CREATE TYPE priority_enum AS ENUM ('low','medium','high','critical');
CREATE TYPE task_status_enum AS ENUM ('todo','in_progress','blocked','done','cancelled');
CREATE TYPE booking_status_enum AS ENUM ('pending','confirmed','cancelled');
CREATE TYPE checkin_type_enum AS ENUM ('in','out');

-- Timestamp trigger
CREATE OR REPLACE FUNCTION trg_set_timestamp() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  email text UNIQUE NOT NULL,
  username text,
  full_name text,
  role role_enum NOT NULL DEFAULT 'pending',
  disabled boolean NOT NULL DEFAULT false,
  avatar_url text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE TRIGGER trg_users_timestamp BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION trg_set_timestamp();

-- Org units, teams
CREATE TABLE IF NOT EXISTS org_units (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  parent_id uuid REFERENCES org_units(id) ON DELETE SET NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS teams (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  org_unit_id uuid REFERENCES org_units(id) ON DELETE SET NULL,
  lead_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Shifts and user_shifts
CREATE TABLE IF NOT EXISTS shifts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  timezone text DEFAULT 'Asia/Ho_Chi_Minh',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_shifts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  shift_id uuid REFERENCES shifts(id) ON DELETE CASCADE,
  start_date date NOT NULL,
  end_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Checkins
CREATE TABLE IF NOT EXISTS checkins (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  check_type checkin_type_enum NOT NULL,
  ts timestamptz NOT NULL DEFAULT now(),
  location text,
  metadata jsonb DEFAULT '{}'::jsonb
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  description text,
  module text,
  sub_module text,
  feature text,
  priority priority_enum NOT NULL DEFAULT 'medium',
  status task_status_enum NOT NULL DEFAULT 'todo',
  creator_id uuid REFERENCES users(id) ON DELETE SET NULL,
  assignee_id uuid REFERENCES users(id) ON DELETE SET NULL,
  team_id uuid REFERENCES teams(id) ON DELETE SET NULL,
  due_date date,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON tasks(assignee_id);
CREATE TRIGGER trg_tasks_timestamp BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION trg_set_timestamp();

-- Meeting rooms & bookings
CREATE TABLE IF NOT EXISTS meeting_rooms (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  capacity integer DEFAULT 1,
  location text,
  resources text[],
  active boolean DEFAULT true,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS room_bookings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id uuid REFERENCES meeting_rooms(id) ON DELETE CASCADE,
  organizer_id uuid REFERENCES users(id) ON DELETE SET NULL,
  attendees uuid[] DEFAULT '{}',
  time_range tstzrange NOT NULL,
  title text,
  description text,
  status booking_status_enum NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE IF EXISTS room_bookings
  ADD CONSTRAINT IF NOT EXISTS room_booking_no_overlap EXCLUDE USING GIST (
    room_id WITH =,
    time_range WITH &&
  );

CREATE INDEX IF NOT EXISTS idx_room_bookings_time ON room_bookings USING GIST (time_range);

-- Leave requests
CREATE TABLE IF NOT EXISTS leave_requests (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  leave_type text,
  start_date date NOT NULL,
  end_date date NOT NULL,
  days numeric NOT NULL CHECK (days >= 0),
  reason text,
  status text DEFAULT 'pending',
  approver_id uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Settings
CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Trigger: assign role on insert (auto admin for specific email)
CREATE OR REPLACE FUNCTION assign_role_on_insert()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.email = 'stephensouth1307@gmail.com' THEN
    NEW.role := 'admin';
  ELSE
    NEW.role := 'pending';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_assign_role ON users;
CREATE TRIGGER trg_assign_role BEFORE INSERT ON users
FOR EACH ROW EXECUTE FUNCTION assign_role_on_insert();

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_bookings ENABLE ROW LEVEL SECURITY;

-- Basic policies (adjust for production)
CREATE POLICY IF NOT EXISTS users_select ON users FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS tasks_select ON tasks FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS tasks_insert ON tasks FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY IF NOT EXISTS checkins_insert ON checkins FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY IF NOT EXISTS leave_select ON leave_requests FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY IF NOT EXISTS booking_select ON room_bookings FOR SELECT USING (true);

-- SEED demo users
INSERT INTO users (id, email, username, full_name, role, created_at)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'stephensouth1307@gmail.com', 'stephensouth', 'Stephen South', 'admin', now()),
  ('00000000-0000-0000-0000-000000000002', 'duyen@vine.com', 'duyen', 'Nguyễn Thị Duyên', 'admin', now()),
  ('00000000-0000-0000-0000-000000000003', 'long@vine.com', 'long', 'Quách Thành Long', 'leader', now()),
  ('00000000-0000-0000-0000-000000000004', 'binh@vine.com', 'binh', 'Trần Văn Bình', 'staff', now())
ON CONFLICT DO NOTHING;

-- SEED sample org and teams
INSERT INTO org_units (id, name) VALUES ('11111111-1111-1111-1111-111111111111', 'HQ') ON CONFLICT DO NOTHING;
INSERT INTO teams (id, name, org_unit_id, lead_user_id)
VALUES ('22222222-2222-2222-2222-222222222222', 'Platform', '11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000003')
ON CONFLICT DO NOTHING;

-- SEED meeting rooms
INSERT INTO meeting_rooms (id, name, capacity, location) VALUES 
  ('33333333-3333-3333-3333-333333333333', 'Room Alpha', 8, 'Floor 3'),
  ('33333333-3333-3333-3333-333333333334', 'Room Beta', 4, 'Floor 2'),
  ('33333333-3333-3333-3333-333333333335', 'Room Gamma', 12, 'Floor 4')
ON CONFLICT DO NOTHING;

-- SEED sample task
INSERT INTO tasks (id, title, description, module, feature, priority, status, creator_id, assignee_id, created_at)
VALUES ('44444444-4444-4444-4444-444444444444', 'Demo: Thiết kế Dashboard', 'Tạo UI dashboard Vine', 'Task Management','Tạo giao diện','high','todo',
        '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004', now())
ON CONFLICT DO NOTHING;
