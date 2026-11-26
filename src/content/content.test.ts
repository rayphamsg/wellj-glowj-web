import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { en } from "./en/index.ts";
import { vi } from "./vi/index.ts";

/** Flattens an object's keys so both languages can be compared. */
function keys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

describe("content", () => {
  it("vi and en dictionaries have identical keys", () => {
    assert.deepEqual(keys(vi).sort(), keys(en).sort());
  });

  it("headline accents are part of their headline", () => {
    for (const d of [vi, en]) assert.ok(d.home.headline.includes(d.home.headlineAccent));
  });

  it("uses the approved Stage 1 headlines, category and signup copy", () => {
    assert.equal(vi.home.headline, "Bù lại để luôn tươi.");
    assert.equal(en.home.headline, "Hydrate Your Glow.");
    assert.equal(vi.home.category, "GlowJ — Mix Khoáng Rạng Ngời.");
    assert.equal(en.home.category, "Natural electrolyte hydration for active women.");
    assert.equal(vi.signup.label, "Số Zalo của bạn");
    assert.equal(vi.signup.submitLabel, "Nhắn tôi khi GlowJ ra mắt");
    assert.equal(en.signup.label, "Your Zalo number");
    assert.equal(en.signup.submitLabel, "Tell me when GlowJ launches");
  });

  it("keeps the Vietnamese category phrase out of the English locale", () => {
    const english = JSON.stringify(en).toLowerCase();
    assert.ok(!english.includes("bù khoáng"));
    assert.ok(!english.includes("mix khoáng"));
  });

  it("uses the current product identity, not the previous one", () => {
    assert.equal(vi.meta.title, "GlowJ — Mix Khoáng Rạng Ngời");
    // The previous identity "Mix bù khoáng rạng ngời" is mentioned only in a source comment, never in copy.
    assert.ok(!JSON.stringify(vi).toLowerCase().includes("mix bù khoáng"));
  });

  it("states the functional message as electrolytes (English never says minerals)", () => {
    assert.equal(vi.meta.description, "Bù khoáng điện giải, cấp nước từ bên trong — cho vẻ ngoài tươi khỏe, rạng ngời mỗi ngày. Sắp ra mắt.");
    assert.equal(vi.home.support.body, "Cơ thể mất nước và điện giải nhiều hơn bạn nghĩ. GlowJ giúp bạn bù lại theo một cách tự nhiên hơn — để luôn tươi khỏe, rạng ngời.");
    assert.equal(en.meta.title, "GlowJ — Natural electrolyte hydration for active women");
    assert.equal(en.meta.description, "Natural electrolyte hydration for active women. Hydrate your glow. Coming soon.");
    assert.equal(en.home.support.body, "Your body loses more water and electrolytes than you notice. GlowJ helps you replenish in a more natural way — so you can stay fresh and radiant.");
    assert.ok(!JSON.stringify(en).toLowerCase().includes("mineral"));
    assert.ok(!JSON.stringify(vi).toLowerCase().includes("khoáng chất"));
  });

  it("keeps the unchanged headlines, moments and signup copy", () => {
    assert.deepEqual(vi.home.support.moments, ["Một ngày bận rộn.", "Một trận pickleball.", "Một buổi tập.", "Một chiều ngoài nắng."]);
    assert.deepEqual(en.home.support.moments, ["A busy day.", "A pickleball match.", "A workout.", "An afternoon in the heat."]);
    assert.equal(vi.signup.submitLabel, "Nhắn tôi khi GlowJ ra mắt");
    assert.equal(en.signup.submitLabel, "Tell me when GlowJ launches");
  });

  it("carries no copy from another brand", () => {
    const text = JSON.stringify([vi, en]).toLowerCase();
    assert.ok(!text.includes("ironj"));
    assert.ok(!text.includes("bù khoáng tự nhiên"));
  });
});

describe("headline line breaks", () => {
  for (const [name, d] of [["vi", vi], ["en", en]] as const) {
    it(`${name}: both manual-break sets spell the approved headline, and the accent is its last word`, () => {
      assert.equal(d.home.headlineLines.wide.join(" "), d.home.headline);
      assert.equal(d.home.headlineLines.narrow.join(" "), d.home.headline);
      assert.ok(d.home.headline.endsWith(d.home.headlineAccent));
      assert.ok(!d.home.headlineAccent.includes(" "));
    });
  }
});
