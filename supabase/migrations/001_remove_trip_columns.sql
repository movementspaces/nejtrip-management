-- Remove trip_type, package_type, and destination columns from trips table
ALTER TABLE public.trips
DROP COLUMN IF EXISTS trip_type,
DROP COLUMN IF EXISTS package_type,
DROP COLUMN IF EXISTS destination;
