-- Remove the unique constraint on vehicle_registration_number to allow policy renewals
-- This allows multiple policies (e.g., one active, multiple expired) for the same vehicle.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'policies_vehicle_registration_number_key'
  ) THEN
    ALTER TABLE policies DROP CONSTRAINT policies_vehicle_registration_number_key;
  END IF;
END $$;
