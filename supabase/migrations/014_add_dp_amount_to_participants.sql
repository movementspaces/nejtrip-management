-- Add DP amount field to participants table
-- Allow manual input of DP amount (range 1000000-1500000)

ALTER TABLE participants ADD COLUMN dp_amount BIGINT DEFAULT NULL;

-- Add comment for clarity
COMMENT ON COLUMN participants.dp_amount IS 'Manual DP amount input (range 1,000,000 - 1,500,000)';

-- Create index for queries
CREATE INDEX idx_participants_dp_amount ON participants(dp_amount);
