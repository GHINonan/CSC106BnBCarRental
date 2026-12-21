# BnB Car Rental System — Team Setup

CSC106 Software Engineering 1 | Team UI/UX

This guide is for running our shared academic test project. The functional implementation is currently on `feature/kier-ui`. Do not merge into `main` without agreement from the project lead.

## Requirements

- Git, VS Code, and Node.js compatible with the project's engines field (Node 22.18+ on the 22.x line, or 24.12+).
- Access to the shared private GitHub repository.
- The existing team Supabase project's URL and **publishable** API key, provided by a teammate with access to that project.

The repository already contains the Vue/Vuetify frontend and the source of the payment and license upload Edge Functions. The running Supabase project contains the tables, functions, storage buckets, RLS policies, and scheduled booking-expiration job. Do not create a separate Supabase project or rerun the setup SQL against the shared project unless the lead specifically asks you to do so.

## 1. Clone the working branch

If you have not cloned the repository:

```powershell
git clone --branch feature/kier-ui https://github.com/GHINonan/CSC106BnBCarRental.git
```

```powershell
cd CSC106BnBCarRental
```

If you already have the repository, open its root folder. First check for uncommitted changes and save or commit them before switching branches.

```powershell
git status
```

```powershell
git fetch origin
```

```powershell
git switch feature/kier-ui
```

```powershell
git pull
```

If Git reports that the branch does not exist locally, use `git switch --track origin/feature/kier-ui` instead of `git switch feature/kier-ui`.

## 2. Open the actual Vue application

```powershell
cd carRentalSystem
```

```powershell
code .
```

If VS Code's `code` command is unavailable, use VS Code File → Open Folder and select the `carRentalSystem` folder.

## 3. Configure the Supabase connection

In the `carRentalSystem` folder, copy `.env.example` to `.env.local`:

```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Open `.env.local` and replace the placeholders with the existing team's Supabase **project URL** and **publishable key**:

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Never place a secret key, service-role key, database password, GCash password, or administrator password in the frontend files or Git repository. Do not commit `.env.local`.

An optional, business-approved GCash QR asset can be configured later. Do not use a real receiving account or transfer real money during prototype testing.

## 4. Install and run

Run these commands separately:

```powershell
npm.cmd ci
```

```powershell
npm.cmd run dev -- --port 5173 --strictPort
```

Open:

- Customer website: http://localhost:5173/
- Booking tracking: http://localhost:5173/track-booking
- Administrator login: http://localhost:5173/admin/login

The payment and driver's license upload Edge Functions currently accept localhost port 5173. If you use another origin or port, ask a project administrator to configure the matching allowed-origin secrets for both functions. Do not change the functions to allow every origin just to make testing easier.

## 5. Administrator access

Ask the project lead or authorized Supabase manager to create an individual Auth user and add that user's UID to the `admin_users` table. Use your own account, and never share a password in commits or public messages. Customer bookings do not require a user account.

## 6. Team workflow

For reviewing/testing, use `feature/kier-ui`. If assigned a new change, create an individual feature branch from the current working branch using a unique name.

```powershell
git switch -c feature/your-name-task
```

Use clear commit messages and push your own branch, then request review from the team lead. The lead should decide whether the integration target is `testBranch` or `main`. Do not force-push or overwrite another teammate's branch.

## 7. Test with fictional information only

Use sample names, dates, reference numbers, images and amounts. Do not upload real identity documents, real GCash receipts or payment details. The business must confirm the GCash receiving account, required downpayment, receipt/document retention, and privacy and production security safeguards before live use.

Test the complete flow:
1. Browse vehicles and check date availability.
2. Submit a test booking and save the reference/passcode privately.
3. Upload a fictional sample driver's license and verify it in the admin dashboard.
4. Approve the booking; confirm its 48-hour payment deadline.
5. Submit a sample GCash receipt and verify it manually in the admin dashboard.
6. Confirm the booking status is Confirmed and conflicting reservations are blocked.
7. Test invalid credentials, rejected documents/payments, and unpaid expiration.
8. Add, edit and deactivate a test vehicle and check the customer listing.
9. Sign out and confirm that the admin dashboard redirects to login.

## 8. Build and deployment status

```powershell
npm.cmd run build
```

Kier's local build passed. The bundle-size warning is a performance improvement opportunity, not a failed build. Each teammate should test independently.

Cloudflare Pages deployment is planned only after the team completes the UI review and testing. It will require the correct root directory (`carRentalSystem`), build command, output folder, public Vite configuration, and allowed origins for both upload functions. Until the business's launch requirements and security safeguards are verified, any hosted version must remain a restricted academic test deployment.

## Backend handoff

The shared Supabase environment is the currently working backend. Its full reproducible schema and migration history still need to be reviewed and consolidated in Git before a new team member or future developer can recreate it from scratch. Do not mistake a successful frontend build for confirmation of a complete production deployment.
