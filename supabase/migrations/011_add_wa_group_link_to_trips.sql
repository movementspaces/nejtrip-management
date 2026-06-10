-- Add wa_group_link column to trips table
ALTER TABLE public.trips
ADD COLUMN IF NOT EXISTS wa_group_link text;
