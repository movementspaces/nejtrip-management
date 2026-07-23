-- Migration 026: Add booking_ref and refund detail columns to participants table

ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS booking_ref text,
  ADD COLUMN IF NOT EXISTS refund_bank text,
  ADD COLUMN IF NOT EXISTS refund_account text,
  ADD COLUMN IF NOT EXISTS refund_name text;

COMMENT ON COLUMN public.participants.booking_ref IS 'Kode unik booking (misal: NEJ-XXXXX) dari pendaftar';
COMMENT ON COLUMN public.participants.refund_bank IS 'Nama bank tujuan refund';
COMMENT ON COLUMN public.participants.refund_account IS 'Nomor rekening tujuan refund';
COMMENT ON COLUMN public.participants.refund_name IS 'Nama pemilik rekening tujuan refund';
