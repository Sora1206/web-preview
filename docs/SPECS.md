# Technical Specification

## Database Schema (Cloudflare D1 / SQLite)
```sql
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  package_name TEXT NOT NULL CHECK (
    package_name IN ('Setup 1', 'Setup 2', 'Setup 3')
  ),
  booking_date TEXT NOT NULL CHECK (
    strftime('%Y-%m-%d', booking_date) IS NOT NULL AND
    strftime('%Y-%m-%d', booking_date) = booking_date
  ),
  time_slot TEXT NOT NULL CHECK (
    time_slot IN ('02:00', '02:45', '03:30', '05:30', '06:15', '07:00', '08:00', '08:45')
  ),
  customer_name TEXT NOT NULL CHECK (length(customer_name) BETWEEN 2 AND 120),
  phone TEXT NOT NULL CHECK (length(phone) BETWEEN 1 AND 30),
  pax INTEGER NOT NULL CHECK (
    (package_name = 'Setup 1' AND pax BETWEEN 1 AND 6) OR
    (package_name = 'Setup 2' AND pax BETWEEN 1 AND 8) OR
    (package_name = 'Setup 3' AND pax BETWEEN 1 AND 12)
  ),
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (
    status IN ('PENDING', 'CONFIRMED')
  ),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CONSTRAINT unique_slot UNIQUE (booking_date, time_slot)
);
```

`booking_date` is the studio's Malaysia calendar date (`YYYY-MM-DD`). Store `time_slot` in UTC; convert the published Malaysia-time slot before database reads/writes and convert it back for display:

| Malaysia time | UTC |
| --- | --- |
| 10:00 AM | 02:00 |
| 10:45 AM | 02:45 |
| 11:30 AM | 03:30 |
| 01:30 PM | 05:30 |
| 02:15 PM | 06:15 |
| 03:00 PM | 07:00 |
| 04:00 PM | 08:00 |
| 04:45 PM | 08:45 |

The unique constraint locks one booking per date and time across all setups.

Use D1 prepared statements (`.prepare().bind()`) for every query. Public availability returns only dates and taken slots, never personal information, and uses `Cache-Control: no-store`. Protect admin pages and API routes with Cloudflare Access and verify the Access token in the Worker.