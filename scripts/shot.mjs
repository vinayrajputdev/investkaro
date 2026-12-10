// Screenshots a running server one viewport at a time (full-page captures
// time out with the WebGL hero in software rendering).
// Usage: node scripts/shot.mjs [url] [name] [widths]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const url = process.argv[2] ?? "http://localhost:3311/en";
const name = process.argv[3] ?? "home";
const widths = (process.argv[4] ?? "1440,390").split(",").map(Number);
mkdirSync("shots", { recursive: true });

const browser = await chromium.launch({ headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
for (const width of widths) {
  const height = width > 800 ? 900 : 844;
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
  page.on("pageerror", (e) => console.log("pageerror:", e.message));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    document.fonts.ready;
    localStorage.setItem("ik-cookie-ok", "1");
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `shots/${name}-${width}-00.png` });
  const h = await page.evaluate(() => document.body.scrollHeight);
  let k = 1;
  for (let y = height * 0.85; y < h; y += height * 0.85) {
    await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `shots/${name}-${width}-${String(k++).padStart(2, "0")}.png` });
  }
  console.log(`shots/${name}-${width} x${k}`);
  await page.close();
}
await browser.close();
