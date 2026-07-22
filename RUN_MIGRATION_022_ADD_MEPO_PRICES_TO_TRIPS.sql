-- 1. Tambahkan kolom mepo_prices (JSONB)
ALTER TABLE public.trips ADD COLUMN IF NOT EXISTS mepo_prices jsonb default '{}'::jsonb;

-- 2. Hapus kolom price lama jika ada
ALTER TABLE public.trips DROP COLUMN IF EXISTS price;

-- 3. Seed Data (Opsional, untuk mengisi harga awal trip yang sudah ada sesuai request)
UPDATE public.trips
SET mepo_prices = '{
  "Jakarta": 4700000,
  "Surabaya": 4400000,
  "Makassar": 3900000,
  "Bau-Bau": 3500000,
  "Ambon": 3200000,
  "Banda Neira": 2700000
}'::jsonb
WHERE trip_category = 'Open Trip' 
  AND trip_type = 'Via Pelni' 
  AND duration = '5D4N';

UPDATE public.trips
SET mepo_prices = '{
  "Ambon": 3599000,
  "Banda Neira": 2999000
}'::jsonb
WHERE trip_category = 'Open Trip' 
  AND trip_type = 'Via Pelni' 
  AND duration = '4D3N';

UPDATE public.trips
SET mepo_prices = '{
  "Ambon (Executive)": 4200000,
  "Ambon (VIP)": 4600000,
  "Ambon (Premium)": 5100000,
  "Banda Neira": 2999000
}'::jsonb
WHERE trip_category = 'Open Trip' 
  AND trip_type = 'Via Fastboat' 
  AND duration = '4D3N';
