-- Migration 023: Add Payment Preference and DP Amount

-- Add payment_preference to participants
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS payment_preference text DEFAULT 'Full Payment';

COMMENT ON COLUMN public.participants.payment_preference IS 'Pilihan pembayaran peserta saat mendaftar: DP atau Full Payment';

-- Add dp_amount to participants
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS dp_amount numeric DEFAULT 0;

COMMENT ON COLUMN public.participants.dp_amount IS 'Nominal DP yang harus dibayarkan jika payment_preference = DP';

