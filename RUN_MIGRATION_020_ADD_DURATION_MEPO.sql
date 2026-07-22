-- Migration: Tambah kolom duration dan meeting_point ke tabel trips
-- Jalankan ini di Supabase SQL Editor

ALTER TABLE trips ADD COLUMN IF NOT EXISTS duration text;
ALTER TABLE trips ADD COLUMN IF NOT EXISTS meeting_point text;

-- Update data trip yang sudah ada berdasarkan trip_type
-- agar cascade booking.html langsung berfungsi

-- Via Fastboat → 4D3N, MEPO: Ambon, Banda Neira
UPDATE trips
SET
  duration      = '4D3N',
  meeting_point = 'Ambon, Banda Neira'
WHERE trip_type = 'Via Fastboat'
  AND (duration IS NULL OR duration = '');

-- Via Pelni → perlu pengecekan manual durasi per trip
-- Default 4D3N jika end_date - start_date <= 4 hari, else 5D4N
UPDATE trips
SET
  duration = CASE
    WHEN (end_date - start_date) <= 3 THEN '3D2N'
    WHEN (end_date - start_date) <= 4 THEN '4D3N'
    ELSE '5D4N'
  END,
  meeting_point = CASE
    WHEN (end_date - start_date) <= 4 THEN 'Ambon, Banda Neira'
    ELSE 'Jakarta, Surabaya, Makassar, Bau-Bau, Ambon, Banda Neira'
  END
WHERE trip_type = 'Via Pelni'
  AND (duration IS NULL OR duration = '')
  AND start_date IS NOT NULL
  AND end_date IS NOT NULL;

-- Via Pesawat → 3D2N, MEPO: Ambon, Banda Neira
UPDATE trips
SET
  duration      = '3D2N',
  meeting_point = 'Ambon, Banda Neira'
WHERE trip_type = 'Via Pesawat'
  AND (duration IS NULL OR duration = '');

-- Private Trip → MEPO: Ambon
UPDATE trips
SET
  meeting_point = 'Ambon'
WHERE trip_category = 'Private Trip'
  AND (meeting_point IS NULL OR meeting_point = '');

-- Cek hasilnya
SELECT id, trip_code, trip_name, trip_type, trip_category, duration, meeting_point, start_date, end_date
FROM trips
ORDER BY created_at DESC;
