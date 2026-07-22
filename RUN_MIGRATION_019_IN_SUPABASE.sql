-- ====================================================================
-- MIGRATION 019: PUBLIC BOOKING FORM SUPPORT
-- ====================================================================
-- WAJIB dijalankan agar form booking publik (booking.html) bisa
-- menyimpan data peserta ke database Supabase.
--
-- Jalankan di: Supabase Dashboard → SQL Editor → New Query
-- ====================================================================

-- 1. Tambah kolom email ke tabel participants
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS email text;

COMMENT ON COLUMN public.participants.email IS 'Email peserta untuk konfirmasi booking';

-- 2. Tambah kolom booking_source (untuk membedakan input admin vs form publik)
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS booking_source text DEFAULT 'admin';

COMMENT ON COLUMN public.participants.booking_source IS 'Sumber booking: admin (input manual) atau public_form (dari form publik klien)';

-- 3. Index untuk performa query
CREATE INDEX IF NOT EXISTS idx_participants_email ON public.participants(email);
CREATE INDEX IF NOT EXISTS idx_participants_booking_source ON public.participants(booking_source);

-- 4. RLS Policy: Anon (tanpa login) boleh INSERT ke participants HANYA dari form publik
CREATE POLICY "Public can submit booking form"
  ON public.participants
  FOR INSERT
  TO anon
  WITH CHECK (booking_source = 'public_form');

-- 5. RLS Policy: Anon boleh SELECT trips yang aktif (untuk dropdown trip di form)
CREATE POLICY "Public can view trips"
  ON public.trips
  FOR SELECT
  TO anon
  USING (status IN ('Perencanaan', 'Terkonfirmasi', 'Dalam Perjalanan'));

-- ====================================================================
-- Verifikasi: jalankan query ini untuk memastikan kolom sudah ada
-- ====================================================================
SELECT
  column_name,
  data_type,
  column_default,
  is_nullable
FROM information_schema.columns
WHERE table_name = 'participants'
  AND column_name IN ('email', 'booking_source')
ORDER BY ordinal_position;
