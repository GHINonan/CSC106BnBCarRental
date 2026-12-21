# BnB Car Rental System - driver license customer update

Copy the extracted carRentalSystem folder into the original checkout and replace matching
files. This patch updates the booking success step and tracking page, adds the license page,
service and route, and retains the GCash payment route and the administrator auth guard.
It does not replace the working administrator dashboard or payment page. The previously
deployed license Edge Function source is included for team development and version control.

Requirements: driver_license_submissions table, private driver-licenses bucket, 
get_driver_license_context and service-only submit_driver_license RPCs, deployed
submit-driver-license Edge Function with legacy JWT verification disabled for that
function, and existing Vite publishable credentials. No new npm packages.

Submit a new test booking, save both booking credentials, then choose Upload driver's
license. Upload a fictional JPG/PNG sample image with no personal data. Verify the
database record is Submitted and an image exists in private storage. Tracking should show
Submitted and prevent duplicate submissions. Rejected submissions can be replaced once
administrator review is implemented. No real documents should be collected before
retention and access policies are confirmed and production safeguards are in place.

The approval trigger is intentionally not activated yet so the existing admin flow stays
functional until the admin document review UI is connected; previously approved or confirmed
bookings are not changed.
