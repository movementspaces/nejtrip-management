-- ====================================================================
-- MIGRATION 027: RLS POLICIES AGAR HALAMAN CEK PESANAN (/cek-pesanan) BERFUNGSI
-- ====================================================================
-- Tanpa policy ini, Supabase memblokir akses dari role 'anon' (publik)
-- sehingga hasil pencarian pesanan selalu kosong ("Pesanan tidak ditemukan").
-- ====================================================================

-- 1. Izinkan publik (anon) membaca data peserta di halaman Cek Pesanan
DROP POLICY IF EXISTS "Public can view participants" ON public.participants;
CREATE POLICY "Public can view participants"
  ON public.participants
  FOR SELECT
  TO anon
  USING (true);

-- 2. Izinkan publik (anon) mengupdate data peserta saat mengajukan Refund
DROP POLICY IF EXISTS "Public can submit refund" ON public.participants;
CREATE POLICY "Public can submit refund"
  ON public.participants
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- 3. Izinkan publik (anon) membaca data trip (agar Nama Trip selalu bisa dimuat)
DROP POLICY IF EXISTS "Public can view trips" ON public.trips;
DROP POLICY IF EXISTS "Public can view all trips" ON public.trips;
CREATE POLICY "Public can view all trips"
  ON public.trips
  FOR SELECT
  TO anon
  USING (true);
