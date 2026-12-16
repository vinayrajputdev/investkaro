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
await page.goto(base + "/en", { waitUntil: "load" });
await page.waitForTimeout(2500);

// 2. No 3D canvas left on the page.
ok("no WebGL canvas in hero", (await page.locator("canvas").count()) === 0);

// 3. Home shows the two calculator cards, no calculator inside.
const cards = page.locator('#calculator a[href*="/calculators/"]');
ok("home has 5 calculator cards", (await cards.count()) === 5, String(await cards.count()));
ok("home section has no inputs", (await page.locator("#calculator input").count()) === 0);

// 3a. Header menus: Our Services (3) and Calculators (5).
await page.locator("header nav button[aria-haspopup]").nth(0).click();
await page.waitForTimeout(400);
ok("Our Services menu shows 3 links", (await page.locator('header nav a[href*="/services/"]').count()) === 3);
await page.locator("header nav button[aria-haspopup]").nth(1).click();
await page.waitForTimeout(400);
ok("Calculators menu shows 5 links", (await page.locator('header nav a[href*="/calculators/"]').count()) === 5);
ok("home has partners and social sections", (await page.locator("#partners").count()) === 1 && (await page.locator("#social").count()) === 1);
ok("Prudent opens the FundzBazar link", (await page.locator('#partners a[href^="https://www.fundzbazar.com/customisedlinkregistration/"]').count()) === 1);
ok("footer has awareness disclaimer", (await page.locator("footer").innerText()).includes("awareness and education purposes"));
for (const u of ["/en/services/mutual-funds", "/en/services/insurance", "/en/services/portfolio-review", "/en/about"]) {
  const r = await page.goto(base + u, { waitUntil: "load" });
  await page.waitForTimeout(900);
  ok(`${u} loads`, r.status() === 200 && (await page.locator("h1").count()) === 1);
}

// 3b. Planner: move the monthly slider, value updates.
const setRange = (loc, v) =>
  loc.evaluate((el, v) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    set.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, v);
await page.goto(base + "/en/calculators/mutual-fund-planner", { waitUntil: "load" });
await page.waitForTimeout(900);
await page.evaluate(() => sessionStorage.clear());
await page.reload({ waitUntil: "load" });
ok("planner form page has no results", (await page.locator("#results").count()) === 0);
const totalStat = () => page.locator("#results div.avoid-break", { hasText: "Total value" }).locator("div.font-display").first().innerText();
await page.getByRole("link", { name: "See my results" }).click();
await page.waitForURL("**/mutual-fund-planner/results**");
await page.waitForTimeout(800);
ok("planner default 5,000 x 15y", /25\.23 lakh/.test(await totalStat()), await totalStat());
ok("results page has PDF + WhatsApp", (await page.getByRole("button", { name: "Download PDF report" }).count()) > 0 && (await page.getByRole("button", { name: "Share on WhatsApp" }).count()) > 0);
ok("results URL carries inputs", new URL(page.url()).searchParams.has("d"));

// 3c. Back to the form, change inputs.
await page.getByRole("link", { name: "Change my inputs" }).click();
await page.waitForURL("**/mutual-fund-planner");
await page.waitForTimeout(600);
await setRange(page.locator('input[type=range][aria-label="Monthly investment"]'), 10000);
const rate = page.locator('input[type=range][aria-label="Expected annual return"]');
await setRange(rate, 18);
await page.waitForTimeout(400);
ok("return above 15% shows warning", await page.locator('main [role="note"]').first().isVisible());
await setRange(rate, 12);
await page.waitForTimeout(400);
await page.getByRole("link", { name: "See my results" }).click();
await page.waitForURL("**/results**");
await page.waitForTimeout(800);
ok("planner 10,000 x 15y", /50\.4\d lakh/.test(await totalStat()), await totalStat());

// 3d. A shared link opens the same result in a fresh browser.
const shared = page.url();
const ctx2 = await browser.newContext();
const p2 = await ctx2.newPage();
await p2.goto(shared, { waitUntil: "load" });
await p2.waitForTimeout(800);
const v2 = await p2.locator("#results div.avoid-break", { hasText: "Total value" }).locator("div.font-display").first().innerText();
ok("shared link reproduces result", /50\.4\d lakh/.test(v2), v2);
await ctx2.close();

// 4. Switch to Hindi keeps the inputs and the page.
await page.goto(base + "/en/calculators/mutual-fund-planner", { waitUntil: "load" });
await page.waitForTimeout(900);
await page.locator('a[hreflang="hi"]').click();
await page.waitForURL("**/hi/calculators/mutual-fund-planner");
await page.waitForTimeout(1500);
const kept = await page.locator("main input[type=range]").evaluateAll((els) => els.map((e) => e.value));
ok("language switch keeps planner input", kept.includes("10000"), kept.slice(0, 3).join(","));
ok("html lang is hi", (await page.locator("html").getAttribute("lang")) === "hi");
const cookies = await ctx.cookies();
ok("language remembered in cookie", cookies.some((c) => c.name === "ik-lang" && c.value === "hi"));

// 4b. Comparison results show Option A and Option B.
await page.goto(base + "/en/calculators/mf-vs-traditional/results", { waitUntil: "load" });
await page.waitForTimeout(800);
const res = await page.locator("#results").innerText();
ok("comparison shows Option A and B", res.includes("Option A") && res.includes("Option B"));
ok("comparison has PDF button", await page.getByRole("button", { name: "Download PDF report" }).first().isVisible());

// 5. Enquiry form, on home and on the contact page: State only, inline errors, then success.
for (const url of ["/en#talk", "/en/contact"]) {
  await page.goto(base + url, { waitUntil: "load" });
  await page.waitForTimeout(900);
  ok(`${url}: no City field, State is a dropdown`, (await page.locator('#talk input[name="city"]').count()) === 0 && (await page.locator('#talk select[name="state"]').count()) === 1);
  await page.locator("#talk button[type=submit]").click();
  const errs = await page.locator("#talk p.text-risk").allInnerTexts();
  ok(`${url}: empty form shows 5 inline errors`, errs.length === 5 && errs.some((e) => /state/i.test(e)), errs.length + ": " + errs.join(" | "));
  await page.locator('#talk input[name="name"]').fill("Test Person");
  await page.locator('#talk input[name="mobile"]').fill("9876543210");
  await page.locator('#talk select[name="state"]').selectOption("Telangana");
  await page.locator('#talk input[name="interest"][value="sip"]').evaluate((el) => {
    el.checked = true;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await page.locator('#talk input[name="consent"]').check();
  await page.locator("#talk button[type=submit]").click();
  await page.waitForTimeout(1600);
  ok(`${url}: valid form shows thank-you`, await page.locator('#talk [role="status"]').isVisible());
}
await page.goto(base + "/en/contact", { waitUntil: "load" });
await page.waitForTimeout(900);
const contactText = await page.locator("main").innerText();
ok("contact page shows phone and address", contactText.includes("88660 45649") && contactText.includes("Pratappur"));
ok("header links to contact", (await page.locator('header a[href="/en/contact"]').count()) > 0);
const headTxt = await page.locator("header").innerText();
ok("header: Contact Us, About Us, Blogs, no Talk to us", /Contact Us/.test(headTxt) && /About Us/.test(headTxt) && /Blogs/.test(headTxt) && !/Talk to us/i.test(headTxt));
ok("header: phone, no Sahi Hai mark", (await page.locator('header a[href="https://www.mutualfundssahihai.com/"]').count()) === 0 && (await page.locator('header a[href^="tel:"]').count()) >= 1);
ok("contact page has Google map and address text", (await page.locator('main iframe[src*="maps.google.com"]').count()) === 1 && (await page.locator("main address").innerText()).includes("Pratappur"));

// 5b. Renamed comparison and no riskometer.
await page.goto(base + "/en", { waitUntil: "load" });
await page.waitForTimeout(900);
ok("home shows new comparison name", (await page.locator("#calculator").innerText()).includes("Mutual Fund vs LIC"));
await page.goto(base + "/en/calculators/goal-planner", { waitUntil: "load" });
await page.waitForTimeout(900);
const goalForm = await page.locator("main").innerText();
ok("goal form has Wealth creation, no Something else", goalForm.includes("Wealth creation") && !goalForm.includes("Something else"));
await page.goto(base + "/en/calculators/goal-planner/results", { waitUntil: "load" });
await page.waitForTimeout(800);
ok("no riskometer on goal results", !/riskometer/i.test(await page.locator("body").innerText()));

// 5c. Founder content (client copy, 13 Dec).
await page.goto(base + "/en/about", { waitUntil: "load" });
await page.waitForTimeout(900);
const aboutTxt = await page.locator("main").innerText();
ok("about: founder photo, CWM, 50+, no placeholders", (await page.locator('img[src="/team/ashutosh-singh-office.webp"]').count()) === 1 && aboutTxt.includes("CWM") && aboutTxt.includes("50+") && !/Photo coming soon|Award Title/.test(aboutTxt));
ok("about: LIC section with surrender warning", (await page.locator("#policy-check").count()) === 1 && aboutTxt.includes("Surrendering a policy early"));
await page.goto(base + "/en", { waitUntil: "load" });
await page.waitForTimeout(900);
ok("home: founder block links to about", (await page.locator('#founder a[href="/en/about"]').count()) === 1);
await page.goto(base + "/en/services/portfolio-review", { waitUntil: "load" });
await page.waitForTimeout(900);
ok("portfolio review: LIC section", (await page.locator("#policy-check").count()) === 1);

// 6. Every page carries ARN and the disclaimer.
const body = await page.locator("footer").innerText();
ok("footer has ARN-327920", body.includes("ARN-327920"));
ok("footer has EN + HI disclaimer", body.includes("subject to market risks") && body.includes("बाज़ार जोखिमों"));

// 7. No em dashes anywhere visible.
for (const l of ["en", "hi", "en/calculators/mutual-fund-planner", "hi/calculators/mutual-fund-planner", "en/calculators/mf-vs-traditional", "hi/calculators/mf-vs-traditional", "en/calculators/mutual-fund-planner/results", "hi/calculators/mf-vs-traditional/results", "en/contact", "hi/contact", "en/about", "hi/about", "en/services/mutual-funds", "hi/services/mutual-funds", "hi/services/insurance", "hi/services/portfolio-review"]) {
  await page.goto(`${base}/${l}`, { waitUntil: "load" });
  await page.waitForTimeout(900);
  // Video titles come from the client's YouTube channel as written, so the social feed is skipped.
  const text = await page.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll("#social, script, style, noscript").forEach((n) => n.remove()); return c.innerText ?? c.textContent; });
  ok(`no em/en dashes on /${l}`, !/[—–]/.test(text));
}

ok("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
console.log(results.join("\n"));
