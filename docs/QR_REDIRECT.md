# Bottle-label QR redirect (`/qr`)

Approved by the founder on 2026-12-17. The QR printed on the bottle label contains the fixed
address `https://drinkglowj.com/qr`. It must never change, because labels cannot be reprinted.

- `/qr` answers a **302 temporary redirect** (never 301, so phones do not remember it) to
  `qrRedirects.default` in `src/config/qr.ts`. Default:
  `https://drinkglowj.com/?utm_source=qr_label&utm_medium=qr&utm_campaign=glowj_bottle`.
- **To change the destination:** edit only `src/config/qr.ts`, run the checks, push to the
  production branch. Nothing else changes; no reprint.
- **Per-lot codes** (`/qr/lot-202701`): add an entry under `lots`. A lot without an entry, or a
  malformed one, uses the default, so a printed code never leads to a 404.
- **Scan log:** each scan writes one anonymous JSON line (`"event":"qr_scan"`: time, device class
  ios/android/desktop/bot/other, lot, UTM, destination; no IP, no full User-Agent) to the Netlify
  function log (Netlify → Logs → Functions). Netlify keeps these logs for a short time only; for
  long-term scan counts, use the UTM `utm_source=qr_label` in the site's analytics once one is approved.
- The response is `Cache-Control: no-store` and `X-Robots-Tag: noindex`.
- The path is case-sensitive: `/QR` (capitals) is a 404. Some QR generators upper-case addresses,
  so decode the final print proof with a phone and check it reads exactly `/qr` (lowercase).
  Do not add a `/QR` -> `/qr` rule in `next.config.ts`: Next.js matches redirect sources
  case-insensitively, so it would also catch `/qr` and loop (tested 2026-12-17).
- The log line carries `method`: `HEAD` means a link preview or a check, not a phone scan. iPads
  report themselves as Macs, so they are logged as `desktop`.
- Changing the destination is a push to the production branch, so it needs the founder's go-ahead.
- Code: `src/app/qr/route.ts`, `src/app/qr/[lot]/route.ts`, `src/lib/qr.ts`, tests in `src/lib/qr.test.ts`.

Print notes (from the spec): QR at least 1.5–2 cm, keep the white quiet zone, test on the
curved bottle before the print run.
