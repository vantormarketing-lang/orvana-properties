CREATE TABLE IF NOT EXISTS property_offers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 property_id uuid NOT NULL REFERENCES properties(id) ON DELETE RESTRICT,
 customer_name text NOT NULL,
 customer_phone text NOT NULL,
 customer_email text,
 deal_type text NOT NULL CHECK (deal_type IN ('sale','rent')),
 offer_amount numeric(14,2) NOT NULL CHECK (offer_amount > 0),
 note text,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected','countered')),
 counter_amount numeric(14,2) CHECK (counter_amount IS NULL OR counter_amount > 0),
 admin_note text,
 consent_at timestamptz NOT NULL DEFAULT now(),
 consent_version text NOT NULL DEFAULT '2026-12-25-v1',
 reviewed_by uuid REFERENCES team_members(id) ON DELETE SET NULL,
 reviewed_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_property_offers_status_created ON property_offers(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_property_offers_property_created ON property_offers(property_id, created_at DESC);