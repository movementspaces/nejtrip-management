-- Rename payment_status to participant_status and update values
ALTER TABLE public.participants
RENAME COLUMN payment_status TO participant_status;

-- Update existing data
UPDATE public.participants
SET participant_status = 'Isi formulir'
WHERE participant_status = 'unpaid';

UPDATE public.participants
SET participant_status = 'DP'
WHERE participant_status = 'DP 50%' OR participant_status = 'DP';

UPDATE public.participants
SET participant_status = 'Lunas'
WHERE participant_status = 'Lunas';

-- Set default value
ALTER TABLE public.participants
ALTER COLUMN participant_status SET DEFAULT 'Isi formulir';

-- Drop trip_status column
ALTER TABLE public.participants
DROP COLUMN IF EXISTS trip_status;
