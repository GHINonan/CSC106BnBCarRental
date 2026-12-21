# GCash frontend update

Copy the extracted carRentalSystem folder contents into the existing Git checkout's
carRentalSystem directory; accept replacements. This patch contains TrackBookingView.vue,
PaymentView.vue, the payments service, and the router with the existing admin guard.
It does not change AdminDashboardView.vue or the booking form. The previously deployed
Edge Function's source is included in supabase/functions for version control.

Requirements: existing payments table and private payment-proofs bucket, get_gcash_payment_context
and service-only submit_gcash_payment RPCs, deployed submit-gcash-payment Edge Function
with its own legacy JWT verification disabled, and existing VITE_SUPABASE_URL and
VITE_SUPABASE_PUBLISHABLE_KEY. Keep .env.local and all secret keys out of Git.

Start: npm.cmd run dev (no new dependencies).

Test with a newly submitted booking that has rental_rate_at_booking populated.
Approve the booking, use Check Bookings, and proceed to payment. Use a fictional amount
below or equal to the rental total, a unique fake transaction reference, and a JPG/PNG sample image.
Verify the payment record and private storage object. Verify it says Submitted and the booking
is still Approved. Retry with wrong credentials, an expired booking, a duplicate submission,
and invalid file types. The app does not process money, and payment review is not yet connected.

The payment page intentionally has no real GCash recipient. Once authorized by the business,
a QR image can be placed in public/ and the local environment variable VITE_GCASH_QR_PATH
set to its URL path (for example /gcash-qr.png). Keep the project in test mode until the
receiving account, required downpayment amount, receipt retention, privacy handling and
production rate limiting have been confirmed and implemented.
