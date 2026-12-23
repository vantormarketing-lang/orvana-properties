-- ORVANA PRO migration 003: indexes for relationship lookups and operational queues.
-- Safe to re-run; these indexes do not modify or delete application data.

CREATE INDEX IF NOT EXISTS idx_property_media_property_cover_sort
  ON property_media(property_id, is_cover DESC, sort_order ASC);

CREATE INDEX IF NOT EXISTS idx_viewings_assigned_scheduled
  ON viewings(assigned_to, scheduled_at DESC);

CREATE INDEX IF NOT EXISTS idx_followups_assigned_due
  ON follow_ups(assigned_to, due_at ASC);

CREATE INDEX IF NOT EXISTS idx_leads_property_created
  ON leads(property_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_deals_property_created
  ON deals(property_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_deals_lead_created
  ON deals(lead_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_team_members_created
  ON team_members(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_created
  ON audit_logs(created_at DESC);
