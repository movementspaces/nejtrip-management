-- Migration 019: Public Booking Form Support
-- Adds email column, booking_source column, and RLS policies for anonymous access

-- 1. Add email column to participants
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS email text;

COMMENT ON COLUMN public.participants.email IS 'Email peserta untuk konfirmasi booking';

-- 2. Add booking_source column to participants
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS booking_source text DEFAULT 'admin';

COMMENT ON COLUMN public.participants.booking_source IS 'Sumber booking: admin (input manual) atau public_form (dari form publik klien)';

-- 3. Add index for performance
CREATE INDEX IF NOT EXISTS idx_participants_email ON public.participants(email);
CREATE INDEX IF NOT EXISTS idx_participants_booking_source ON public.participants(booking_source);

-- 4. RLS Policy: Anon users can INSERT participants only if booking_source = 'public_form'
CREATE POLICY "Public can submit booking form"
  ON public.participants
  FOR INSERT
  TO anon
  WITH CHECK (booking_source = 'public_form');

-- 5. RLS Policy: Anon users can SELECT trips (to show available trips on booking page)
CREATE POLICY "Public can view trips"
  ON public.trips
  FOR SELECT
  TO anon
  USING (status IN ('Perencanaan', 'Terkonfirmasi', 'Dalam Perjalanan'));
