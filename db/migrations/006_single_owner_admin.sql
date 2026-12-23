-- Ensure the first-owner setup endpoint can never create multiple owner accounts.
-- The existing production database was checked and currently has exactly one owner.
CREATE UNIQUE INDEX IF NOT EXISTS idx_team_members_single_owner
  ON team_members (role)
  WHERE role = 'owner_admin';
