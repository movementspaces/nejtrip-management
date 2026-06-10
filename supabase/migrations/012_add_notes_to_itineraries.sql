-- Add notes column to itineraries table
ALTER TABLE public.itineraries
ADD COLUMN IF NOT EXISTS notes text;
