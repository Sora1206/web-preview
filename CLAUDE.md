# Raya Photography Studio Booking Website

## Project Overview
A simple, mobile-first, short-term Raya photography booking website inspired by `icadeyou.com` (simplified to 3 setups/packages only). Customers view available dates on a calendar grid, pick an open time slot, submit their details, and click a WhatsApp button to inform the studio and pay manually via WhatsApp (handled by a human staff member).

## Two-Phase Roadmap
1. **Phase 1 — Client Preview (`raya-preview/`):** Static HTML, CSS, and vanilla JS only. Hosted on GitHub Pages for client approval by `.github/workflows/deploy-preview.yml`, which publishes only this folder. Uses browser `localStorage` for preview data (no backend).
2. **Phase 2 — Production (`production/`):** Cloudflare Workers static assets and API with a D1 (SQLite) database.

## Coding Conventions
- **Modular architecture:** Keep HTML, CSS, and JavaScript strictly separated into external files (`css/`, `js/`). Avoid inline `<style>` blocks and inline JavaScript logic.
- **Mobile-first UI:** Most customers arrive from Instagram/TikTok on mobile phones.
- **Security (Phase 2 Cloudflare):**
  - Use D1 parameterized statements with `.prepare().bind()` for all SQL queries.
  - Protect `/admin*` and `/api/admin*` with Cloudflare Access for approved staff; verify the Access token in the Worker.
  - Never expose credentials in frontend JavaScript or commit secrets. Keep local secrets in ignored `.dev.vars` and production secrets in Worker secrets.
  - Public availability responses may include dates and taken times only, never customer data, and must use `Cache-Control: no-store`.
  - Include `<meta name="robots" content="noindex, nofollow">` on the admin page.
- **Single-slot locking rule (Current):** Lock **1 booking per `booking_date + time_slot` across all 3 setups** (i.e., if Setup 1 is booked at 10:00 AM, 10:00 AM becomes unavailable for Setup 2 and Setup 3 as well).

## Packages (3 Setups)
1. **Setup 1:** Klasik Kampung — RM120 (30 mins • Max 6 pax • All softcopies)
2. **Setup 2:** Minimalist Moden — RM150 (30 mins • Max 8 pax • All softcopies)
3. **Setup 3:** Family Grand — RM180 (45 mins • Max 12 pax • Softcopies + 2 prints)

## Key Pages & Features
### Customer Page (`index.html` / `index.php`)
- The Phase 1 `index.html` is the public marketing front page for the studio, with package highlights and links to the booking flow.
- The Phase 1 booking calendar and customer form live in `booking.html`.
- 3 package/setup preview cards (click to select).
- Real calendar grid showing day (`Sun`–`Sat`) and date boxes:
  - Open dates show remaining slot count (e.g., `5 left`).
  - Completely booked dates show `FULL` (disabled, soft red).
  - Dates outside the Raya window are greyed out.
- Time slot buttons (`10:00 AM` to `04:45 PM`): booked slots are struck through and disabled.
- Customer details form: Full Name, Phone/WhatsApp, Number of Pax, Notes (optional).
- Confirmation box with generated Reference ID (e.g., `RY-1024`) and a pre-filled WhatsApp redirect button (`https://wa.me/60123456789?text=...`).

### Hidden Admin Page (`admin.html` / `admin.php`)
- Preview: the public front page links to the demo admin preview for client review. Production admin pages must be protected by Cloudflare Access and must not rely on a public preview link for security.
- Password-protected demo preview login; this is not production authentication.
- Summary stat cards: Total, Pending, Confirmed, Setup 1, Setup 2, Setup 3.
- Filter bookings by date.
- Actions: **Confirm** (sets status to `CONFIRMED`) and **Cancel** (deletes booking & immediately reopens the time slot).
- One-click **Export CSV** report.

## Important Rules for Agent
- Do NOT introduce automated WhatsApp APIs (Meta Cloud API, Fonnte, Twilio, etc.) — payment and confirmation are intentionally handled manually by staff via `wa.me` redirect.
- Do NOT add multi-room concurrent booking unless explicitly requested later; keep `UNIQUE(booking_date, time_slot)`.
- Keep paths relative (e.g., `css/style.css`, `js/preview.js`) so GitHub Pages loads assets cleanly.

## Progress Tracking
Status: `[ ]` to do · `[~]` changed but not tested · `[x]` tested.

### Preview fixes
- [ ] Move demo data and shared booking storage/loading into `js/store.js` for both pages.
- [ ] Pass the selected setup from landing-page links to `booking.html` and preselect it.
- [ ] Prevent spreadsheet formula injection in CSV exports.
- [ ] Wrap all `localStorage` calls in `preview.js` and `admin.js` in `try/catch`.
- [ ] Accept common Malaysian phone formats and normalize before saving.
- [ ] Disable past dates and past time slots using Malaysia time (UTC+8).
- [ ] Restore keyboard focus after selecting a package.
- [ ] Replace the placeholder studio WhatsApp number with the confirmed number.
- [ ] Confirm the Raya booking window with the owner before changing the current 10 March–10 April 2027 window.

### Production tasks
- [x] Use SQLite-compatible D1 schema syntax and keep the unique booking-date/time-slot constraint.
- [ ] Implement public availability and booking creation, plus admin list, add, confirm, cancel, and CSV export APIs.
- [ ] Validate packages, dates, slots, pax limits, phone numbers, and text lengths on the server.
- [ ] Rely on the unique slot constraint to prevent double bookings and show a friendly conflict message.
- [ ] Set and implement an expiry policy for unpaid pending bookings after the owner chooses a duration.
- [ ] Add server-verified Turnstile spam protection and rate limiting.
- [ ] Use longer, unguessable booking reference IDs.
- [ ] Make booking confirmation clearly state that a slot is pending until payment.
- [ ] Add a PDPA privacy notice, terms, and refund/reschedule policies.
- [ ] Define seasonal customer-data deletion and regular backup-export procedures.
- [ ] Add real studio photos, contact details, and location; remove preview labels before launch.

## Hosting Decision
- **Approved by the owner on 2026-12-31:** Cloudflare Workers static assets and API with a D1 database.

## Change Log
- **2026-12-31:** Initialized this progress tracker and recorded the unconfirmed Cloudflare proposal. Corrected the preview data description to `localStorage`. Files touched: `CLAUDE.md`.
- **2026-12-31:** Recorded the approved Cloudflare Workers + D1 hosting decision and added the D1 schema/security guidance. The schema passed local SQLite checks for execution, slot uniqueness, and validation constraints; it has not been deployed to D1. Files touched: `CLAUDE.md`, `docs/SPECS.md`, `production/schema.sql`.
- **2026-12-31:** Added a GitHub Pages Actions workflow that deploys only the client preview folder. Files touched: `.github/workflows/deploy-preview.yml`, `CLAUDE.md`.