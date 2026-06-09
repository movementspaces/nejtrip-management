-- Migration 004: Add missing columns to participants
alter table public.participants
  add column if not exists id_number text,
  add column if not exists city text,
  add column if not exists emergency_contact text,
  add column if not exists departure_city text;
