-- Run this in Supabase SQL Editor to enable additional charges feature
-- Copy all lines below and paste into Supabase SQL Editor, then click "Run"

-- Add additional charges field to participants table
-- Stores multiple charges as JSON array: [{ description: "Kamar tambahan", amount: 300000 }, ...]

ALTER TABLE participants ADD COLUMN additional_charges JSONB DEFAULT '[]'::jsonb;

-- Add comment for clarity
COMMENT ON COLUMN participants.additional_charges IS 'Array of additional charges: [{ description: string, amount: number }]';

-- Create index for queries
CREATE INDEX idx_participants_additional_charges ON participants USING GIN(additional_charges);
