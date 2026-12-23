-- Persistent in-app notifications, scoped to each active team member.
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
  event_key text NOT NULL,
  category text NOT NULL CHECK (category IN ('activity','reminder')),
  entity_type text,
  entity_id text,
  title text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  UNIQUE (member_id, event_key)
);
CREATE INDEX IF NOT EXISTS idx_notifications_member_unread
  ON notifications (member_id, created_at DESC)
  WHERE read_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_notifications_member_recent
  ON notifications (member_id, created_at DESC);
