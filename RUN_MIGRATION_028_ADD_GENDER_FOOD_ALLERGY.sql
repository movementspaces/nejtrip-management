-- Migration 028: Add jenis_kelamin (gender) and alergi_makanan (food allergy) to participants

-- Add jenis_kelamin column
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS jenis_kelamin text
  CHECK (jenis_kelamin IS NULL OR jenis_kelamin IN ('Laki-laki', 'Perempuan'));

COMMENT ON COLUMN public.participants.jenis_kelamin IS 'Jenis kelamin peserta: Laki-laki atau Perempuan';

-- Add alergi_makanan column
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS alergi_makanan text;

COMMENT ON COLUMN public.participants.alergi_makanan IS 'Alergi makanan peserta (opsional, kosong jika tidak ada)';
