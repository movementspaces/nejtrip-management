-- Migration 007: Add notes column to evaluations table
-- This column will store kritik & saran

alter table public.evaluations
  add column if not exists notes text;

-- Update existing schema documentation
comment on column public.evaluations.notes is 'Kritik dan saran dalam format: Kritik: [...] Saran: [...]';
