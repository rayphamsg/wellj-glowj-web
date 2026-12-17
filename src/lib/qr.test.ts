import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { QR_ALLOWED_HOSTS, qrRedirects } from "../config/qr.ts";
import { deviceFromUserAgent, handleQrScan, resolveQrDestination } from "./qr.ts";

const DEFAULT = "https://drinkglowj.com/?utm_source=qr_label&utm_medium=qr&utm_campaign=glowj_bottle";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148";

describe("bottle-label QR redirect", () => {
  it("defaults to the approved homepage address with the qr_label UTM", () => {
    assert.equal(qrRedirects.default, DEFAULT);
    assert.equal(resolveQrDestination().destination, DEFAULT);
  });

  it("answers a temporary 302 (never 301), uncached, to the destination", () => {
    const res = handleQrScan(new Request("https://drinkglowj.com/qr"), undefined, () => {});
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), DEFAULT);
    assert.match(res.headers.get("cache-control") ?? "", /no-store/);
  });

  it("sends unknown or malformed lots to the default instead of a 404", () => {
    assert.equal(resolveQrDestination("lot-209912").destination, DEFAULT);
    assert.equal(resolveQrDestination("<script>").destination, DEFAULT);
    assert.equal(resolveQrDestination("<script>").lot, "invalid");
    for (const key of ["__proto__", "constructor", "tostring", "hasownproperty"]) {
      assert.equal(resolveQrDestination(key).destination, DEFAULT, key);
    }
    assert.equal(handleQrScan(new Request("https://drinkglowj.com/qr/x"), "x", () => {}).status, 302);
  });

  it("uses a lot's own destination when one is configured (case-insensitive)", () => {
    const lotUrl = "https://drinkglowj.com/?utm_source=qr_label&utm_medium=qr&utm_campaign=glowj_bottle&utm_content=lot-202701";
    const config = { default: DEFAULT, lots: { "lot-202701": lotUrl } };
    assert.deepEqual(resolveQrDestination("LOT-202701", config), { destination: lotUrl, lot: "lot-202701", matched: true });
    assert.equal(resolveQrDestination("lot-202702", config).destination, DEFAULT);
  });

  it("never points back at /qr (no redirect loop)", () => {
    for (const url of [qrRedirects.default, ...Object.values(qrRedirects.lots)]) {
      assert.ok(!new URL(url).pathname.toLowerCase().startsWith("/qr"), url);
    }
  });

  it("only points at https on the brand's own domain", () => {
    for (const url of [qrRedirects.default, ...Object.values(qrRedirects.lots)]) {
      const u = new URL(url);
      assert.equal(u.protocol, "https:");
      assert.ok((QR_ALLOWED_HOSTS as readonly string[]).includes(u.hostname), url);
    }
  });

  it("logs one anonymous line per scan with time, device and UTM, and no IP", () => {
    const lines: string[] = [];
    handleQrScan(
      new Request("https://drinkglowj.com/qr", { headers: { "user-agent": IPHONE, "x-forwarded-for": "203.0.113.9" } }),
      undefined,
      (l) => lines.push(l),
    );
    assert.equal(lines.length, 1);
    const entry = JSON.parse(lines[0]);
    assert.equal(entry.event, "qr_scan");
    assert.equal(entry.device, "ios");
    assert.equal(entry.method, "GET");
    assert.equal(entry.utm_source, "qr_label");
    assert.equal(entry.utm_medium, "qr");
    assert.equal(entry.utm_campaign, "glowj_bottle");
    assert.ok(!Number.isNaN(Date.parse(entry.at)));
    assert.ok(!lines[0].includes("203.0.113.9"));
    assert.ok(!lines[0].includes("iPhone OS"));
  });

  it("still redirects when logging fails", () => {
    const res = handleQrScan(new Request("https://drinkglowj.com/qr"), undefined, () => {
      throw new Error("log down");
    });
    assert.equal(res.status, 302);
  });

  it("classifies devices coarsely", () => {
    assert.equal(deviceFromUserAgent(IPHONE), "ios");
    assert.equal(deviceFromUserAgent("Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile"), "android");
    assert.equal(deviceFromUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), "desktop");
    assert.equal(deviceFromUserAgent("curl/8.5.0"), "bot");
    assert.equal(deviceFromUserAgent(null), "other");
  });
});
