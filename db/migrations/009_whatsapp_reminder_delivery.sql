-- Outbound WhatsApp reminder delivery log. Only opted-in leads are eligible.
CREATE TABLE IF NOT EXISTS notification_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_key text NOT NULL UNIQUE,
  lead_id uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  viewing_id uuid NOT NULL REFERENCES viewings(id) ON DELETE CASCADE,
  recipient_phone text NOT NULL,
  template_name text NOT NULL,
  template_language text NOT NULL DEFAULT 'ar',
  template_parameters jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','failed')),
  attempts smallint NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  provider_message_id text,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_notification_deliveries_pending
  ON notification_deliveries (next_attempt_at, created_at)
  WHERE status='pending';
