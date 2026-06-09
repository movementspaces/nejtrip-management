-- Migration 005: Add price column to vendors
alter table public.vendors
  add column if not exists price numeric(14,2) default 0;
