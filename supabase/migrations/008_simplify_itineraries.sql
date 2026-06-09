-- Migration 008: Simplify itineraries table structure
-- Store full itinerary description in single row per trip instead of multiple rows per day

-- Drop existing constraints if needed and keep the structure simpler
-- The notes column will store the full itinerary description
-- day_number will be set to 1 (all itineraries for a trip in one row)
-- activity_title will be the trip name
-- activity_time will be null

-- Columns stay the same, but usage changes:
-- - trip_id: which trip this itinerary belongs to
-- - day_number: always 1 (one itinerary per trip)
-- - activity_time: null (we use full datetime in notes)
-- - activity_title: trip name or "Itinerary [trip_name]"
-- - notes: full itinerary description with all days/activities/bullets
-- - created_at: timestamp

-- No new schema changes needed, just document the change above
comment on table public.itineraries is 'Stores itinerary descriptions. One record per trip with full itinerary in notes field.';
comment on column public.itineraries.notes is 'Full itinerary description with all days, activities, and bullet points';
