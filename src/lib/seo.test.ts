import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { absoluteUrl, languageAlternates, SHARE_IMAGE_SIZE, shareImageUrl, sitemapEntries } from "./seo.ts";

describe("seo", () => {
  it("builds absolute URLs on the apex domain", () => {
    assert.equal(absoluteUrl("/vi"), "https://drinkglowj.com/vi");
    assert.ok(!absoluteUrl("/").includes("www."));
  });
  it("emits hreflang for vi, en and x-default -> /vi", () => {
    assert.deepEqual(languageAlternates(), {
      vi: "https://drinkglowj.com/vi",
      en: "https://drinkglowj.com/en",
      "x-default": "https://drinkglowj.com/vi",
    });
  });
  it("has one real 1200x630 share image per language, at an absolute apex address", () => {
    const root = new URL("../..", import.meta.url).pathname;
    for (const locale of ["vi", "en"] as const) {
      const url = shareImageUrl(locale);
      assert.equal(url, `https://drinkglowj.com/images/glowj-share-${locale}.png`);
      const png = readFileSync(join(root, "public/images", `glowj-share-${locale}.png`));
      assert.ok(png.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), "a PNG");
      assert.equal(png.readUInt32BE(16), SHARE_IMAGE_SIZE.width);
      assert.equal(png.readUInt32BE(20), SHARE_IMAGE_SIZE.height);
      assert.ok(png.length < 600_000, `${locale} share image is ${png.length} bytes; keep it light for messaging apps`);
    }
    assert.notEqual(shareImageUrl("vi"), shareImageUrl("en"));
  });

  it("wires the share image into Open Graph and Twitter for each page", () => {
    const layout = readFileSync(new URL("../app/[locale]/layout.tsx", import.meta.url), "utf8");
    assert.match(layout, /images: \[\{ url: shareImageUrl\(locale\), \.\.\.SHARE_IMAGE_SIZE, alt: meta\.title \}\],/);
    assert.match(layout, /twitter: \{ card: "summary_large_image", [^}]*images: \[shareImageUrl\(locale\)\] \}/);
  });

  it("lists every locale in the sitemap with alternates", () => {
    const entries = sitemapEntries([""]);
    assert.deepEqual(
      entries.map((e) => e.url),
      ["https://drinkglowj.com/vi", "https://drinkglowj.com/en"],
    );
    for (const entry of entries) assert.equal(entry.alternates.languages["x-default"], "https://drinkglowj.com/vi");
  });
});
