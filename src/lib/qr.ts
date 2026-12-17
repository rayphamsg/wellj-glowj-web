import { qrRedirects } from "../config/qr.ts";

type QrConfig = { default: string; lots: Readonly<Record<string, string>> };

const LOT_PATTERN = /^[a-z0-9][a-z0-9-]{0,39}$/;

export type QrDevice = "ios" | "android" | "desktop" | "bot" | "other";

/** Destination for a scan of /qr (no lot) or /qr/<lot>. Unknown lots use the default. */
export function resolveQrDestination(
  lot?: string,
  config: QrConfig = qrRedirects,
): { destination: string; lot: string | null; matched: boolean } {
  if (lot === undefined) return { destination: config.default, lot: null, matched: true };
  const key = lot.toLowerCase();
  if (!LOT_PATTERN.test(key)) return { destination: config.default, lot: "invalid", matched: false };
  const own = Object.prototype.hasOwnProperty.call(config.lots, key) ? config.lots[key] : undefined;
  return own ? { destination: own, lot: key, matched: true } : { destination: config.default, lot: key, matched: false };
}

/** Coarse device class from the User-Agent. Nothing else from the request is kept. */
export function deviceFromUserAgent(ua: string | null): QrDevice {
  if (!ua) return "other";
  if (/bot|crawler|spider|preview|facebookexternalhit|curl|wget|python|headless/i.test(ua)) return "bot";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  if (/android/i.test(ua)) return "android";
  if (/windows|macintosh|linux|cros/i.test(ua)) return "desktop";
  return "other";
}

/** One anonymous log line per scan: time, device class, lot and the UTM of the destination. No IP, no full User-Agent. */
export function qrScanLogLine(input: {
  destination: string;
  lot: string | null;
  matched: boolean;
  device: QrDevice;
  method: string;
  at: Date;
}): string {
  const utm = new URL(input.destination).searchParams;
  return JSON.stringify({
    event: "qr_scan",
    at: input.at.toISOString(),
    device: input.device,
    // HEAD = a link preview or a check, not a phone scan.
    method: input.method === "HEAD" ? "HEAD" : "GET",
    lot: input.lot,
    lot_matched: input.matched,
    utm_source: utm.get("utm_source"),
    utm_medium: utm.get("utm_medium"),
    utm_campaign: utm.get("utm_campaign"),
    destination: input.destination,
  });
}

/** Temporary redirect (302), never cached, so a new destination applies to the next scan. */
export function handleQrScan(request: Request, lot?: string, log: (line: string) => void = console.log): Response {
  const resolved = resolveQrDestination(lot);
  try {
    log(qrScanLogLine({ ...resolved, device: deviceFromUserAgent(request.headers.get("user-agent")), method: request.method, at: new Date() }));
  } catch {
    // Logging must never block the redirect.
  }
  return new Response(null, {
    status: 302,
    headers: {
      Location: resolved.destination,
      "Cache-Control": "no-store, max-age=0",
      "X-Robots-Tag": "noindex",
    },
  });
}
