// Behaviour checks against a running server: locale redirect, language
// switch keeping calculator inputs, form validation, return warning.
// Usage: node scripts/check.mjs [base]
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:3311";
const results = [];
const ok = (name, pass, info = "") => results.push(`${pass ? "PASS" : "FAIL"}  ${name}${info ? `  (${info})` : ""}`);

const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });

// 1. Bare URL redirects by Accept-Language.
for (const [al, want] of [["hi-IN,hi;q=0.9", "/hi"], ["en-US,en;q=0.9", "/en"]]) {
  const ctx = await browser.newContext({ locale: al.split(",")[0], extraHTTPHeaders: { "accept-language": al } });
  const page = await ctx.newPage();
  await page.goto(base + "/");
  ok(`redirect for ${al}`, new URL(page.url()).pathname === want, page.url());
  await ctx.close();
}

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(base + "/en", { waitUntil: "networkidle" });
await page.waitForTimeout(2500);

// 2. No 3D canvas left on the page.
ok("no WebGL canvas in hero", (await page.locator("canvas").count()) === 0);

// 3. Calculator: move monthly slider, value updates.
const slider = page.locator("#calculator input[type=range]").first();
await slider.evaluate((el) => {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  set.call(el, "10000");
  el.dispatchEvent(new Event("input", { bubbles: true }));
});
await page.waitForTimeout(900);
const valEn = await page.locator("#calculator dd.text-forest").first().innerText();
ok("SIP value for 10,000 x 15y", /47\.6 lakh/.test(valEn), valEn);

// 3b. Return above 15% shows the caution note.
const rate = page.locator("#calculator input[type=range]").nth(2);
await rate.evaluate((el) => {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  set.call(el, "18");
  el.dispatchEvent(new Event("input", { bubbles: true }));
});
await page.waitForTimeout(400);
ok("return above 15% shows warning", await page.locator('#calculator [role="note"]').isVisible());
await rate.evaluate((el) => {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  set.call(el, "12");
  el.dispatchEvent(new Event("input", { bubbles: true }));
});
await page.waitForTimeout(400);

// 4. Switch to Hindi keeps the inputs and the page.
await page.locator('a[hreflang="hi"]').click();
await page.waitForURL("**/hi**");
await page.waitForTimeout(1500);
const valHi = await page.locator("#calculator dd.text-forest").first().innerText();
ok("language switch keeps calculator input", /47\.6 लाख/.test(valHi), valHi);
ok("html lang is hi", (await page.locator("html").getAttribute("lang")) === "hi");
const cookies = await ctx.cookies();
ok("language remembered in cookie", cookies.some((c) => c.name === "ik-lang" && c.value === "hi"));

// 5. Form validation shows inline errors, then success.
await page.goto(base + "/en#talk", { waitUntil: "networkidle" });
await page.locator("#talk button[type=submit]").click();
const errCount = await page.locator("#talk p.text-risk").count();
ok("empty form shows 4 inline errors", errCount === 4, String(errCount));
await page.locator('#talk input[name="name"]').fill("Test Person");
await page.locator('#talk input[name="mobile"]').fill("9876543210");
await page.locator('#talk input[name="city"]').fill("Hyderabad");
await page.locator('#talk input[name="consent"]').check();
await page.locator("#talk button[type=submit]").click();
await page.waitForTimeout(1600);
ok("valid form shows thank-you", await page.locator('#talk [role="status"]').isVisible());

// 6. Every page carries ARN and the disclaimer.
const body = await page.locator("footer").innerText();
ok("footer has ARN-327920", body.includes("ARN-327920"));
ok("footer has EN + HI disclaimer", body.includes("subject to market risks") && body.includes("बाज़ार जोखिमों"));

// 7. No em dashes anywhere visible.
for (const l of ["en", "hi"]) {
  await page.goto(`${base}/${l}`, { waitUntil: "networkidle" });
  const text = await page.locator("body").innerText();
  ok(`no em/en dashes on /${l}`, !/[—–]/.test(text));
}

ok("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
