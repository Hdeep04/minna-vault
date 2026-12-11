// Store screenshots of the web version (dist/, from `npx expo export --platform web`), at App Store and Google Play sizes.
// The first screen in Japanese, then in English (after tapping the language switch, testID="lang-switch").
// Saved as JPEG (no transparency, as the App Store requires) in store/screenshots/<device>/.
import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const DIST = path.resolve(process.argv[2] || "dist");
const OUT = path.resolve(process.argv[3] || "store/screenshots");
const DEVICES = [{"dir":"ios-6.1in-1206x2622","w":402,"h":874,"scale":3},{"dir":"ios-6.9in-1320x2868","w":440,"h":956,"scale":3},{"dir":"android-phone-1080x1920","w":360,"h":640,"scale":3}];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2", ".ico": "image/x-icon" };

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, u);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
for (const d of DEVICES) {
  const dir = path.join(OUT, d.dir);
  fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: d.w, height: d.h }, deviceScaleFactor: d.scale, isMobile: true, hasTouch: true, locale: "ja-JP" });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(dir, "1-ja.jpg"), type: "jpeg", quality: 92 });
  const sw = page.locator('[data-testid="lang-switch"]').first();
  if (await sw.count()) {
    await sw.click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(dir, "2-en.jpg"), type: "jpeg", quality: 92 });
  }
  console.log(d.dir, fs.readdirSync(dir).join(", "));
  await ctx.close();
}
await browser.close();
server.close();
