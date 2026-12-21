-- Optional: run in Supabase SQL Editor only if the teacher/testing project
-- doesn't already have the track_booking RPC with this result format.
-- Uses the existing bookings and vehicles tables and existing pgcrypto extension.
-- No records are deleted or changed. No anonymous table access is granted.
BEGIN;

CREATE OR REPLACE FUNCTION public.track_booking(p_reference text, p_passcode text)
RETURNS TABLE (
  booking_reference text,
  vehicle_name text,
  start_date date,
  end_date date,
  booking_status text,
  payment_deadline timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, extensions, public, pg_temp
AS $$
  SELECT b.reference, v.name, b.start_date, b.end_date,
         b.booking_status, b.payment_deadline
    FROM public.bookings AS b
    JOIN public.vehicles AS v ON v.vehicle_id = b.vehicle_id
   WHERE b.reference = upper(trim(p_reference))
     AND p_passcode IS NOT NULL
     AND length(p_passcode) = 16
     AND b.passcode_hash = crypt(p_passcode, b.passcode_hash);
$$;

REVOKE ALL ON FUNCTION public.track_booking(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_booking(text, text) TO anon, authenticated;

COMMIT;
