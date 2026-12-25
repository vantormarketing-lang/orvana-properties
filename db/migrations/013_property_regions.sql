ALTER TABLE properties ADD COLUMN IF NOT EXISTS governorate varchar(20);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS city varchar(100);
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='properties_governorate_check') THEN
  ALTER TABLE properties ADD CONSTRAINT properties_governorate_check CHECK (governorate IS NULL OR governorate IN ('Menoufia','Qalyubia'));
 END IF;
END $$;
CREATE INDEX IF NOT EXISTS properties_region_city_idx ON properties(governorate,city);
