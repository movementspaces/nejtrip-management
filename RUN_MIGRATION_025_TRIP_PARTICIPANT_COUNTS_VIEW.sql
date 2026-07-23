-- Migration 025: Create a public view for participant counts per trip
-- This allows the anon key to read participant counts without exposing private data

CREATE OR REPLACE VIEW public.trip_participant_counts AS
SELECT
  trip_id,
  COUNT(*) AS booked_count
FROM public.participants
WHERE participant_status != 'Batal'
GROUP BY trip_id;

-- Grant read access to anon and authenticated
GRANT SELECT ON public.trip_participant_counts TO anon, authenticated;
