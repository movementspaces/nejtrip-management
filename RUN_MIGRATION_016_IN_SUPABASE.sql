-- =====================================================
-- COPY DAN JALANKAN DI SUPABASE SQL EDITOR
-- =====================================================
-- Migration: Add color_tag to trips table
-- Purpose: Allow trips to have color tags for visual identification
-- =====================================================

-- Add color_tag column to trips table
ALTER TABLE public.trips
ADD COLUMN IF NOT EXISTS color_tag text;

-- Add comment
COMMENT ON COLUMN public.trips.color_tag IS 'Warna tag untuk identifikasi visual trip (Biru, Orange, Hijau, Merah, Ungu, Pink, Kuning, Abu)';

-- =====================================================
-- SELESAI! Refresh aplikasi untuk melihat perubahan
-- =====================================================
