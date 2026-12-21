# BnB Car Rental — integration for feature/kier-ui

This version is based on the supplied testBranch snapshot. It keeps its Driveway visual design,
routes, booking steps, and demo administrator pages. It adds the Supabase vehicle list from
the supplied feature/kier-ui snapshot and integrates the availability and booking RPCs reported
as working in Kier's earlier local development session. Booking tracking is wired to the
track_booking RPC; its live database setup still needs verification.

## Run locally in VS Code (Windows)

1. Preserve any uncommitted changes and make a backup before copying. Keep your original Git
   checkout and its hidden .git directory; do not create a new unrelated repository.
2. On feature/kier-ui, copy the extracted project's contents into the repository root.
   Replace matching source files and package files, but keep carRentalSystem/.env.local.
   Do not overwrite or delete the original .git folder.
3. cd carRentalSystem
4. Reuse your existing .env.local, or copy .env.example to .env.local and set
   VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY with your project's actual values.
   Never put a secret/service-role key in frontend files.
5. npm.cmd ci
6. npm.cmd run dev

The zip deliberately excludes node_modules, Git metadata, build output and real environment
credentials. If you are not using the existing database, its schema and RPCs must be set up
before real booking can work. The project requires Node 22.18+ in the 22.x line or Node 24.12+.

## Database contract

- vehicles: vehicle_id, name, vehicle_type, rental_rate, description, is_active.
- get_available_vehicles(p_start_date, p_end_date) returns vehicle_id, name, vehicle_type,
  rental_rate, description.
- submit_booking(p_vehicle_id, p_start_date, p_end_date, p_full_name, p_phone, p_email)
  returns booking_reference and booking_passcode.
- track_booking(p_reference, p_passcode) returns booking_reference, vehicle_name,
  start_date, end_date, booking_status, payment_deadline.

The first two RPCs were reported as tested on the existing Supabase project; the client
calls them directly instead of creating duplicate tables or opening RLS. If track_booking is
not already present, review/run carRentalSystem/supabase/track_booking.sql in Supabase SQL
Editor; it assumes the existing bookings/vehicles schema and pgcrypto installation. If the
database reports incompatible column names or a conflicting return type, stop and ask before
altering anything. Don't run it if your existing tracker works.

## Test before pushing

- Home: verify your existing vehicles appear with Philippine peso daily rates.
- Booking: choose future pickup and return dates, select a vehicle, enter test contact
  details, review and submit once. Verify the new pending record in Supabase.
- Save the generated reference and passcode; use Check Bookings to retrieve the status.
  Test a wrong passcode (must not return booking details).
- Test invalid dates; an unavailable vehicle must not be selectable.
- /admin/login and /admin preserve the teammate's prototype, but authentication, real
  booking approval and fleet changes are NOT connected. The dashboard displays only
  fictional data and changes reset on refresh.
- Driver license upload was a local-only prototype. It is deferred because the existing
  backend doesn't implement private uploads/verification; do not collect documents
  until that is implemented securely. Payment integration is also not implemented.
- Do not use real customer information until the full system has been secured and tested.

After verifying the merged app, commit only the intended source/project files to
feature/kier-ui and push for teammate review. Do not merge to main without team agreement.

## Checks performed on the merged snapshot

All ten Vue single-file components passed script/template compilation using the Vue compiler,
and the JavaScript source passed Node syntax checks. The rental service passed mocked tests
for listing, availability, submission, tracking, errors and currency formatting. The npm
lockfile contains the same existing dependency versions as testBranch, plus Supabase's
dependencies from feature/kier-ui. A complete Vite build and real Supabase requests still
need to be tested on your machine because the complete app dependencies and live DB
connection are not available in this workspace.
