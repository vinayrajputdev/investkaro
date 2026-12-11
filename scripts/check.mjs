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

// 3. Home shows the two calculator cards, no calculator inside.
const cards = page.locator('#calculator a[href*="/calculators/"]');
ok("home has 2 calculator cards", (await cards.count()) === 2, String(await cards.count()));
ok("home section has no inputs", (await page.locator("#calculator input").count()) === 0);

// 3a. Header menu lists both calculators.
await page.locator("header nav button[aria-haspopup]").click();
await page.waitForTimeout(400);
ok("Calculators menu shows 2 links", (await page.locator('header nav a[href*="/calculators/"]').count()) === 2);

// 3b. Planner: move the monthly slider, value updates.
const setRange = (loc, v) =>
  loc.evaluate((el, v) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    set.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, v);
await page.goto(base + "/en/calculators/mutual-fund-planner", { waitUntil: "networkidle" });
await page.evaluate(() => sessionStorage.clear());
await page.reload({ waitUntil: "networkidle" });
const totalStat = () => page.locator("#results div.avoid-break", { hasText: "Total value" }).locator("div.font-display").first().innerText();
ok("planner default 5,000 x 15y", /25\.23 lakh/.test(await totalStat()), await totalStat());
await setRange(page.locator('input[type=range][aria-label="Monthly investment"]'), 10000);
await page.waitForTimeout(600);
ok("planner 10,000 x 15y", /50\.4\d lakh/.test(await totalStat()), await totalStat());

// 3c. Return above 15% shows the caution note.
const rate = page.locator('input[type=range][aria-label="Expected annual return"]');
await setRange(rate, 18);
await page.waitForTimeout(400);
ok("return above 15% shows warning", await page.locator('aside [role="note"]').first().isVisible());
await setRange(rate, 12);
await page.waitForTimeout(400);

// 4. Switch to Hindi keeps the inputs and the page.
await page.locator('a[hreflang="hi"]').click();
await page.waitForURL("**/hi/calculators/mutual-fund-planner");
await page.waitForTimeout(1500);
const kept = await page.locator('aside input[type=range]').evaluateAll((els) => els.map((e) => e.value));
ok("language switch keeps planner input", kept.includes("10000"), kept.slice(0, 3).join(","));
ok("html lang is hi", (await page.locator("html").getAttribute("lang")) === "hi");
const cookies = await ctx.cookies();
ok("language remembered in cookie", cookies.some((c) => c.name === "ik-lang" && c.value === "hi"));

// 4b. Comparison page shows Option A and Option B results.
await page.goto(base + "/en/calculators/mf-vs-traditional", { waitUntil: "networkidle" });
const res = await page.locator("#results").innerText();
ok("comparison shows Option A and B", res.includes("Option A") && res.includes("Option B"));
ok("comparison has PDF button", await page.getByRole("button", { name: "Download PDF report" }).first().isVisible());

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
for (const l of ["en", "hi", "en/calculators/mutual-fund-planner", "hi/calculators/mutual-fund-planner", "en/calculators/mf-vs-traditional", "hi/calculators/mf-vs-traditional"]) {
  await page.goto(`${base}/${l}`, { waitUntil: "networkidle" });
  const text = await page.locator("body").innerText();
  ok(`no em/en dashes on /${l}`, !/[—–]/.test(text));
}

ok("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
