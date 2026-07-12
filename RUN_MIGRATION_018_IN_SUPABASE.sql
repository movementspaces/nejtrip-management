-- ====================================================================
-- MIGRATION 018: ADD PARTICIPANT GROUPING
-- ====================================================================
-- Purpose: Enable grouping multiple participants for shared invoice
-- Run this in Supabase SQL Editor
-- ====================================================================

-- Add group_id and group_name columns to participants table
ALTER TABLE public.participants
ADD COLUMN IF NOT EXISTS group_id uuid,
ADD COLUMN IF NOT EXISTS group_name text;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_participants_group_id ON public.participants(group_id);

-- Add comment for documentation
COMMENT ON COLUMN public.participants.group_id IS 'UUID to group multiple participants together. NULL means solo participant.';
COMMENT ON COLUMN public.participants.group_name IS 'Optional name for the group (e.g., "Keluarga Budi", "Rombongan Jakarta")';

-- Verify the changes
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'participants' 
AND column_name IN ('group_id', 'group_name')
ORDER BY ordinal_position;
