-- ORVANA PRO migration 005: prevent duplicate active viewing slots.
-- A property and a sales assignee can each have only one active viewing
-- at the exact same scheduled timestamp. Cancelled/completed viewings do not block reuse.
CREATE UNIQUE INDEX IF NOT EXISTS idx_viewings_unique_active_property_slot
  ON viewings(property_id, scheduled_at)
  WHERE status IN ('scheduled','confirmed');

CREATE UNIQUE INDEX IF NOT EXISTS idx_viewings_unique_active_assignee_slot
  ON viewings(assigned_to, scheduled_at)
  WHERE assigned_to IS NOT NULL AND status IN ('scheduled','confirmed');
