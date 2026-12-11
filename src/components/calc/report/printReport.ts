// Prints the results page as the PDF report in English, Hindi or both (brief F-04).
//
// The results pages rebuild themselves from the `?d=` inputs in the address,
// so the other language's report is the same URL under /en/ or /hi/. We load
// that URL in a hidden same-origin frame, copy its finished report into this
// page (print-only), and print once. One print dialog, one PDF file, no popup
// for a blocker to stop, and the charts and tables are the other language's
// own render, not a translation of this one.

import { CONTACT, type Locale } from "@/i18n";
import { commonText } from "@/i18n/calc-common";
import { reportFileName, setPreparedFor, type ReportLang } from "@/lib/report";

const ALT_ID = "ik-report-alt";
const STYLE_ID = "ik-report-style";
const FOOT_ID = "ik-report-foot";
const LOAD_TIMEOUT = 20000;
let run = 0;

// The copied report keeps the type rules of its own language (globals.css
// sets them on html[lang]), and the print rules that globals.css gives #results.
const CSS = `
.ik-alt[lang="hi"]{font-family:var(--font-deva),var(--font-archivo),sans-serif}
.ik-alt[lang="hi"] .font-display{font-family:var(--font-deva),var(--font-poppins),sans-serif;letter-spacing:0;line-height:1.3}
.ik-alt[lang="hi"] .italic{font-style:normal}
.ik-alt[lang="en"]{font-family:var(--font-archivo),var(--font-deva),sans-serif}
.ik-alt[lang="en"] .font-display{font-family:var(--font-poppins),var(--font-deva),sans-serif;letter-spacing:revert-layer;line-height:revert-layer}
.ik-alt[lang="en"] .italic{font-style:italic}
@media print{
  html.ik-print-other main{display:none!important}
  .ik-alt .ik-alt-results{display:block!important}
  .ik-alt .ik-alt-results>*+*{margin-top:10px}
  html.ik-print-both .ik-alt{break-before:page}
}`;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

/** The same address in the other language: /en/... <-> /hi/... */
function otherUrl(other: Locale) {
  const u = new URL(window.location.href);
  u.pathname = u.pathname.replace(/^\/(en|hi)(?=\/|$)/, `/${other}`);
  return u.toString();
}

/** Loads the other language's results page and waits until its report is drawn. */
async function loadOther(other: Locale): Promise<HTMLElement | null> {
  const f = document.createElement("iframe");
  f.setAttribute("aria-hidden", "true");
  f.tabIndex = -1;
  // Desktop width, so the charts lay out as they do in the main report.
  f.style.cssText = "position:fixed;left:-12000px;top:0;width:1200px;height:900px;border:0;visibility:hidden;pointer-events:none";
  f.src = otherUrl(other);
  document.body.appendChild(f);
  try {
    const start = Date.now();
    while (Date.now() - start < LOAD_TIMEOUT) {
      await wait(150);
      const doc = f.contentDocument;
      const main = doc?.querySelector("main");
      if (doc?.readyState === "complete" && main?.querySelector("#results svg, #results table")) {
        await doc.fonts.ready;
        await wait(400); // charts measure their width once, then draw
        return document.importNode(main, true) as HTMLElement;
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    f.remove();
  }
}

/** Turns the copied <main> into a print-only block that lives at the end of <body>. */
function mountOther(main: HTMLElement, other: Locale, preparedFor: string, onlyOther: boolean) {
  const box = document.createElement("div");
  box.id = ALT_ID;
  box.lang = other;
  box.className = "calc-wrap ik-alt print-only";
  while (main.firstChild) box.appendChild(main.firstChild);
  // Scripts, the other page's footer rule and screen-only controls have no place here.
  box.querySelectorAll("script, style, .no-print").forEach((n) => n.remove());
  box.querySelector("#results")?.classList.add("ik-alt-results");
  box.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  box.querySelectorAll("details").forEach((d) => (d.open = true));
  const prep = box.querySelector<HTMLElement>("[data-prep]");
  const prepName = box.querySelector<HTMLElement>("[data-prep-name]");
  if (prep && prepName) {
    prepName.textContent = preparedFor;
    prep.hidden = !preparedFor;
  }
  // An uploaded annexure lives only in this tab; carry it over when this language is not printed.
  if (onlyOther && !box.querySelector(".annexure")) {
    const target = box.querySelector(".ik-alt-results") ?? box;
    document.querySelectorAll("main .annexure").forEach((a) => target.appendChild(a.cloneNode(true)));
  }
  document.body.appendChild(box);
  return box;
}

/** The navy page footer in the printed language(s) (brief F-02). */
function footerCss(lang: Locale, langs: ReportLang) {
  const esc = (x: string) => x.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const first = langs === "both" ? lang : langs;
  const c = commonText[first];
  const lines = [`${c.by} · ${c.amfi} · ${CONTACT.phone}`, c.std];
  if (langs === "both") lines.push(commonText[first === "en" ? "hi" : "en"].std);
  return `@media print{@page{@bottom-left{content:"${lines.map(esc).join("\\A ")}"}}}`;
}

function cleanup() {
  document.getElementById(ALT_ID)?.remove();
  document.getElementById(FOOT_ID)?.remove();
  document.documentElement.classList.remove("ik-print-other", "ik-print-both");
}

function addStyle(id: string, css: string) {
  let s = document.getElementById(id) as HTMLStyleElement | null;
  if (!s) {
    s = document.createElement("style");
    s.id = id;
    // At the end of <body>, so it comes after the calculator's own footer rule.
    document.body.appendChild(s);
  }
  s.textContent = css;
}

/**
 * Prints the report. Resolves once the print dialog has been opened, or with
 * false, without printing, when the other language could not be loaded.
 */
export async function printReport({
  lang,
  langs,
  file,
  preparedFor,
  beforePrint,
}: {
  lang: Locale;
  langs: ReportLang;
  file: string;
  preparedFor: string;
  /** Called right before the print window opens (close dialogs here). */
  beforePrint?: () => void;
}) {
  const id = ++run;
  cleanup();
  setPreparedFor(preparedFor);
  document.querySelectorAll("details").forEach((d) => (d.open = true));
  addStyle(STYLE_ID, CSS);

  if (langs !== lang) {
    const other: Locale = lang === "en" ? "hi" : "en";
    const main = await loadOther(other);
    if (main) {
      const box = mountOther(main, other, preparedFor, langs === other);
      document.documentElement.classList.add(langs === "both" ? "ik-print-both" : "ik-print-other");
      addStyle(FOOT_ID, footerCss(lang, langs));
      // Make sure the other script's font is in before the page is laid out for print.
      const ff = getComputedStyle(box).fontFamily;
      try {
        await document.fonts.load(`500 16px ${ff}`, other === "hi" ? "हिंदी रिपोर्ट" : "Report");
        await document.fonts.load(`600 16px ${ff}`, other === "hi" ? "हिंदी रिपोर्ट" : "Report");
      } catch {}
      await document.fonts.ready;
    } else {
      cleanup();
      return false;
    }
  }

  // Let React draw the "Prepared for" line before the page is captured.
  await frame();
  await frame();

  const prev = document.title;
  document.title = reportFileName(file);
  beforePrint?.();
  await frame();
  window.print();
  // Some phone browsers return from print() before the PDF is made, so the
  // copied report and the title stay until the visitor next touches the page.
  const restore = () => {
    if (id === run) {
      document.title = prev;
      cleanup();
    }
    window.removeEventListener("pointerdown", restore, true);
    window.removeEventListener("keydown", restore, true);
  };
  setTimeout(() => {
    window.addEventListener("pointerdown", restore, true);
    window.addEventListener("keydown", restore, true);
  }, 1500);
  return true;
}
