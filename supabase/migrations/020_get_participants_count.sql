-- Migration 020: RPC for participant count
-- Bypasses RLS to get total participants count for generating booking reference

CREATE OR REPLACE FUNCTION public.get_participants_count()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  total_count integer;
BEGIN
  SELECT count(*) INTO total_count FROM public.participants;
  RETURN total_count;
END;
$$;
