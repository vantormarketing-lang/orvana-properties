-- A property can have at most one cover media record.
-- The partial unique index permits any number of non-cover images/videos.
CREATE UNIQUE INDEX IF NOT EXISTS idx_property_media_single_cover
  ON property_media (property_id)
  WHERE is_cover IS TRUE;
