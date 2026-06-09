-- Migration 002: Add trip_type and trip_category columns to trips
-- Run this in Supabase SQL Editor if trips table already exists

alter table public.trips
  add column if not exists trip_type text,
  add column if not exists trip_category text;
