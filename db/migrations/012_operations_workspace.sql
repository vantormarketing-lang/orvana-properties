-- ORVANA PRO operational workspace: partners, team tasks, daily reports and content calendar.
CREATE TABLE IF NOT EXISTS partners (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name varchar(140) NOT NULL,
 partner_type varchar(20) NOT NULL CHECK (partner_type IN ('office','owner','marketer')),
 governorate varchar(20) NOT NULL CHECK (governorate IN ('Menoufia','Qalyubia')),
 city varchar(100) NOT NULL,
 contact_name varchar(100),
 phone varchar(30),
 email varchar(180),
 notes varchar(1200),
 status varchar(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','archived')),
 created_by uuid REFERENCES team_members(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS partners_region_status_idx ON partners(governorate,city,status);
CREATE TABLE IF NOT EXISTS team_tasks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title varchar(180) NOT NULL,
 details varchar(1800),
 assigned_to uuid REFERENCES team_members(id) ON DELETE SET NULL,
 created_by uuid REFERENCES team_members(id) ON DELETE SET NULL,
 due_at timestamptz,
 status varchar(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','done','cancelled')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS team_tasks_due_idx ON team_tasks(status,due_at);
CREATE TABLE IF NOT EXISTS daily_reports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 member_id uuid NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
 report_date date NOT NULL,
 achievements varchar(2000) NOT NULL,
 blockers varchar(1200),
 next_steps varchar(1200),
 created_by uuid REFERENCES team_members(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(member_id,report_date)
);
CREATE INDEX IF NOT EXISTS daily_reports_date_idx ON daily_reports(report_date DESC);
CREATE TABLE IF NOT EXISTS content_calendar (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title varchar(180) NOT NULL,
 content_type varchar(20) NOT NULL CHECK (content_type IN ('post','reel','story','listing')),
 publish_at timestamptz NOT NULL,
 assigned_to uuid REFERENCES team_members(id) ON DELETE SET NULL,
 notes varchar(1500),
 status varchar(20) NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','in_progress','ready','published','cancelled')),
 created_by uuid REFERENCES team_members(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS content_calendar_publish_idx ON content_calendar(publish_at,status);
