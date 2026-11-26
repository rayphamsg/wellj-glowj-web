import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { en } from "../../content/en/index.ts";
import { vi } from "../../content/vi/index.ts";

const root = new URL("../../..", import.meta.url).pathname;
const read = (path: string) => readFileSync(join(root, path), "utf8");
const share = read("src/components/sections/ShareLink.tsx");
const form = read("src/components/sections/SignupForm.tsx");
const page = read("src/app/[locale]/page.tsx");

/**
 * After a successful signup: the confirmation, one line about what happens next, then a share button.
 * Behaviour in a real browser (clipboard on desktop, share sheet on touch, nothing sent to a server,
 * sizes at 390 and 1440) is proved by `npm run test:e2e`; node has no DOM here, so this pins the code and the copy.
 */
describe("after-signup copy (DRAFT: founder and legal review before it goes live)", () => {
  for (const [name, d] of [["vi", vi], ["en", en]] as const) {
    it(`${name}: has the note and every share key`, () => {
      assert.ok(d.signup.successNote.trim().length > 0);
      for (const key of ["label", "copied", "title", "text"] as const) assert.ok(d.signup.share[key].trim().length > 0, key);
    });

    it(`${name}: the note says no more than the consent notice does (GlowJ gets in touch about the launch)`, () => {
      assert.match(d.signup.consentNotice, /GlowJ/);
      assert.match(d.signup.successNote, /GlowJ/);
      assert.ok(!/Zalo/.test(d.signup.successNote), "the note does not name a channel");
      assert.ok(!/ưu đãi|đầu tiên|chỉ một|offer|discount|first|only one|free|miễn phí/i.test(d.signup.successNote), "no extra promise");
    });

    it(`${name}: makes no product-effect claim`, () => {
      const text = JSON.stringify([d.signup.successNote, d.signup.share]).toLowerCase();
      assert.ok(!/hiệu quả|chữa|cure|heal|boost|detox|benefit|clinically|proven/.test(text));
    });
  }

  it("keeps the two languages distinct and the Vietnamese-only phrase out of English", () => {
    assert.notEqual(vi.signup.successNote, en.signup.successNote);
    assert.ok(!JSON.stringify(en.signup).toLowerCase().includes("khoáng"));
  });
});

describe("ShareLink", () => {
  it("is a client component that shares only the page's own link", () => {
    assert.match(share, /^"use client";/);
    assert.match(share, /navigator\.share\(\{ title, text, url \}\)/);
    assert.match(share, /navigator\.clipboard\.writeText\(url\)/);
    assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|new Image/.test(share), "nothing is sent to any server");
  });

  it("opens a share sheet only on touch screens, so a computer copies the link", () => {
    assert.match(share, /window\.matchMedia\("\(pointer: coarse\)"\)\.matches/);
  });

  it("ignores a closed share sheet, falls back to copying, and never throws", () => {
    assert.match(share, /error\.name === "AbortError"\) return;/);
    assert.match(share, /\} catch \{\s*\/\* the browser blocked both/);
  });

  it("confirms a copy in a polite live region and clears it", () => {
    assert.match(share, /role="status" aria-live="polite"/);
    assert.match(share, /setTimeout\(\(\) => setCopied\(false\), 2500\)/);
  });

  it("is a thin outlined button of at least 44px that does not compete with the ink CTA, in the existing tokens only", () => {
    assert.match(share, /min-h-11/);
    assert.match(share, /border-2 border-ink bg-transparent/);
    assert.ok(!/bg-ink|rounded|shadow|blur|gradient|#[0-9a-f]{3,6}\b|rgb\(/i.test(share));
  });
});

describe("wiring", () => {
  it("renders the note under the confirmation, only after a successful submission", () => {
    assert.match(form, /\{success && <p className="signup-success[^>]*>\{successMessage\}<\/p>\}\s*\{success && <p className="signup-follow[^>]*>\{successNote\}<\/p>\}/);
  });

  it("shares the official address of the language being viewed, never the preview address", () => {
    assert.match(page, /const shareUrl = absoluteUrl\(localePath\(locale\)\);/);
    assert.match(page, /<ShareLink label=\{share\.label\} copiedLabel=\{share\.copied\} title=\{share\.title\} text=\{share\.text\} url=\{shareUrl\} \/>/);
    assert.ok(!/window\.location|location\.href|document\.URL/.test(share), "never reads the address bar");
  });

  it("puts the share button before the optional Zalo step, which stays hidden without a real link and QR", () => {
    assert.match(page, /<ShareLink [^>]*\/>\s*\{zaloStep\}/);
    assert.match(page, /const zaloStep = zalo && zaloQr \?/);
  });

  it("does not pass the share copy into the form", () => {
    assert.match(page, /const \{ share, \.\.\.signupProps \} = signup;/);
    assert.match(page, /\{\.\.\.signupProps\}/);
  });
});
