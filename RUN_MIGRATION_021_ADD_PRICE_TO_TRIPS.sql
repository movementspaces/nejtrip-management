-- Tambahkan kolom 'price' (harga dasar trip) ke tabel 'trips'
ALTER TABLE public.trips ADD COLUMN IF NOT EXISTS price numeric(14,2) default 0 check (price >= 0);
