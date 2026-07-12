-- Migration 018: Add participant grouping feature
-- This allows multiple participants to be grouped together with shared invoice

-- Add group_id and group_name columns to participants table
ALTER TABLE public.participants
ADD COLUMN IF NOT EXISTS group_id uuid,
ADD COLUMN IF NOT EXISTS group_name text;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_participants_group_id ON public.participants(group_id);

-- Add comment for documentation
COMMENT ON COLUMN public.participants.group_id IS 'UUID to group multiple participants together. NULL means solo participant.';
COMMENT ON COLUMN public.participants.group_name IS 'Optional name for the group (e.g., "Keluarga Budi", "Rombongan Jakarta")';
