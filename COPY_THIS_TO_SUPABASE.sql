-- ========================================
-- COPY & PASTE SQL INI KE SUPABASE
-- ========================================
-- 
-- Langkah:
-- 1. Buka https://supabase.com/dashboard
-- 2. Pilih project Anda
-- 3. Klik "SQL Editor" di sidebar
-- 4. Klik "New query"
-- 5. Copy semua SQL di bawah ini
-- 6. Paste ke SQL Editor
-- 7. Klik "Run" atau tekan Cmd+Enter
-- ========================================

-- Add notes column to evaluations table
alter table public.evaluations 
  add column if not exists notes text;

-- Add comment for documentation
comment on column public.evaluations.notes is 'Kritik dan saran dalam format: Kritik: [...] Saran: [...]';

-- Verify the column was added
select column_name, data_type, is_nullable
from information_schema.columns 
where table_name = 'evaluations' 
  and column_name = 'notes';

-- ========================================
-- Jika berhasil, akan muncul hasil:
-- column_name | data_type | is_nullable
-- notes       | text      | YES
-- ========================================
