-- Add package_price and meeting_point to participants table
ALTER TABLE public.participants
ADD COLUMN IF NOT EXISTS package_price numeric(14,2) default 0 check (package_price >= 0),
ADD COLUMN IF NOT EXISTS meeting_point text;

-- Remove package_price and meeting_point from trips table
ALTER TABLE public.trips
DROP COLUMN IF EXISTS package_price,
DROP COLUMN IF EXISTS meeting_point;
