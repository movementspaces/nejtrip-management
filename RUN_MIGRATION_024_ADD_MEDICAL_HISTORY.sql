-- Migration 024: Add Medical History

-- Add medical_history to participants
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS medical_history text;

COMMENT ON COLUMN public.participants.medical_history IS 'Riwayat penyakit peserta (opsional)';
