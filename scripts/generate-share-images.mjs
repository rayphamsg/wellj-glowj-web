// Generates the share images (Open Graph / Twitter, 1200x630) for /vi and /en into public/images/.
//
// They are the Fill Line poster in the share format: mineral-white air, flat coral liquid, the OFFICIAL
// droplet crossing the fill line with its halo, the official logo, and the approved headline and category
// line taken from the page itself. No bottle, no photography, nothing drawn: the logo is copied from the
// page's own header, the droplet and halo are the files in public/images/, the fonts are the site's.
//
// Needs Playwright (not a project dependency) and a running production build:
//   npm run build && npm start        # in one terminal
//   BASE_URL=http://localhost:3000 PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node scripts/generate-share-images.mjs
// Output is committed; the build never runs this.
const base = process.env.BASE_URL ?? "http://localhost:3000";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

// Geometry, in px on a 1200x630 canvas. The droplet is 330 wide; the fill line crosses it at 58% of its height.
const W = 330, H = W * 1.259, LINE = 430, LEFT = 780, MARGIN = 70;
const top = LINE - 0.58 * H;
const scale = W / 471.8; // the desktop page's droplet is 471.8 wide: caps and halo scale with it

for (const locale of ["vi", "en"]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(`${base}/${locale}`, { waitUntil: "networkidle" });
  await page.evaluate(
    async ({ W, H, LINE, LEFT, MARGIN, top, scale }) => {
      const logo = document.querySelector("header svg").outerHTML;
      const eyebrow = document.querySelector(".air-zone .wrap > p:first-child").textContent.trim();
      const accent = document.querySelector(".headline-accent").textContent;
      const category = [...document.querySelector(".air-zone .wrap > p:last-child").childNodes].find((n) => n.nodeType === 3).textContent;
      const cap = (rise, tail, len) => ({ rise: rise * scale, tail: tail * scale, len: len * scale });
      const c = cap(8, 6, 24);
      const dl = LEFT;
      const accentSpan = (t) => `<span style="font-family:var(--font-accent-face),Georgia,serif;font-style:italic;font-weight:500;font-size:1.05em;letter-spacing:-0.005em;padding-right:.04em;color:#ef4650">${t}</span>`;
      const isEn = document.documentElement.lang === "en";
      const L = isEn ? ["Hydrate", `Your <span style="margin-right:.0735em"></span>${accentSpan(accent)}`] : ["Bù lại để", `luôn <span style="margin-right:.0735em"></span>${accentSpan(accent)}`];
      document.documentElement.style.cssText = "background:#f7faf9";
      document.body.style.cssText = "margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:#f7faf9;color:#0b1212;font-family:var(--font-body-face),system-ui,sans-serif;font-weight:500;-webkit-font-smoothing:antialiased";
      document.body.innerHTML = `
        <div style="position:absolute;left:0;top:${LINE}px;width:1200px;height:${630 - LINE}px;background:#ef4650"></div>
        <div style="position:absolute;left:0;top:${LINE + 4}px;width:1200px;height:2px;background:#f7faf9;opacity:.45"></div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;left:${dl + W * 0.026 + 3 - c.len}px;top:${LINE - c.rise}px;width:${c.len}px;height:${c.rise + c.tail}px"><path d="M0 57 C60 57 88 36 100 0 L100 100 L0 100 Z" fill="#ef4650"/></svg>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;left:${dl + W * 0.974 - 3}px;top:${LINE - c.rise}px;width:${c.len}px;height:${c.rise + c.tail}px"><path d="M100 57 C40 57 12 36 0 0 L0 100 L100 100 Z" fill="#ef4650"/></svg>
        <img src="/images/glowj-halo.svg" style="position:absolute;left:${dl - 0.5258 * W}px;top:${top - 0.56 * W}px;width:${2.0517 * W}px;max-width:none">
        <img src="/images/glowj-droplet.webp" style="position:absolute;left:${dl}px;top:${top}px;width:${W}px;height:${H}px">
        <div style="position:absolute;left:${dl}px;top:${LINE}px;width:${W}px;height:${(1 - 0.58) * H + 2}px;background:#ef4650;opacity:.65"></div>
        <div id="logo" style="position:absolute;left:${MARGIN}px;top:34px;height:60px">${logo}</div>
        <p style="position:absolute;left:${MARGIN}px;top:118px;margin:0;display:flex;align-items:center;font-size:15px;font-weight:600;letter-spacing:.2em;text-transform:uppercase"><span style="display:inline-block;width:28px;height:2px;margin-right:14px;background:#0b1212"></span>${eyebrow}</p>
        <h1 style="position:absolute;left:${MARGIN}px;top:148px;margin:0;white-space:nowrap;font-size:96px;font-weight:700;line-height:${isEn ? 0.98 : 1.04};letter-spacing:${isEn ? "-0.03em" : "-0.02em"}">${L[0]}<br>${L[1]}</h1>
        <p style="position:absolute;left:${MARGIN}px;top:${isEn ? 358 : 366}px;margin:0;display:flex;align-items:center;gap:14px;font-size:24px;font-weight:700;line-height:1.3"><span style="width:44px;height:3px;flex:none;background:#0b1212"></span>${category}</p>
        <p style="position:absolute;left:${MARGIN}px;top:${630 - 70}px;margin:0;font-size:26px;font-weight:700;letter-spacing:.01em">drinkglowj.com</p>`;
      const svg = document.querySelector("#logo svg");
      svg.style.height = "60px"; svg.style.width = "auto"; svg.style.display = "block";
      await document.fonts.ready;
      await new Promise((r) => setTimeout(r, 600));
      await document.fonts.ready;
    },
    { W, H, LINE, LEFT, MARGIN, top, scale },
  );
  // Wait for the droplet and halo to be decoded before the shot.
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  await page.screenshot({ path: `public/images/glowj-share-${locale}.png`, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log(`wrote public/images/glowj-share-${locale}.png`);
  await page.close();
}
await browser.close();
