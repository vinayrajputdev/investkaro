// Lead capture shared by the enquiry form and the PDF download dialog
// (brief Module G, F-06). One type, one set of rules, one sender.

import type { Locale } from "@/i18n";

export type Lead = {
  name: string;
  mobile: string;
  email: string;
  /** State or union territory, English name (client feedback 12 Dec: state only). */
  state: string;
  interest: string[];
  consent: true;
  /** Where the lead came from: the enquiry form or the PDF download dialog. */
  kind: "enquiry" | "pdf-report";
  /** "About: <calculator> — <inputs>" when the visitor came from a result (brief D-11). */
  context?: string;
  // Hidden fields (brief 13.1): never shown to the visitor.
  sourcePage: string;
  utmSource: string;
  utmCampaign: string;
  language: Locale;
  device: "mobile" | "tablet" | "desktop";
};

// Stand-in until the client picks a CRM or form endpoint (brief G-03, G-09).
export const sendLead = (lead: Lead) => new Promise<Lead>((r) => setTimeout(() => r(lead), 700));

/* ---------- validation (brief 13.1) ---------- */
export const cleanMobile = (v: string) => v.replace(/\D/g, "");
export const nameOk = (v: string) => v.trim().length >= 2;
export const mobileOk = (v: string) => /^[6-9]\d{9}$/.test(cleanMobile(v));
export const emailOk = (v: string) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const stateOk = (v: string) => v.trim().length > 0;

const UTM_KEY = "ik-utm";

/** UTM tags of the visit's landing URL, kept for the session so they survive navigation. */
export function readUtm() {
  const q = new URLSearchParams(window.location.search);
  const now = { source: q.get("utm_source") ?? "", campaign: q.get("utm_campaign") ?? "" };
  try {
    if (now.source || now.campaign) sessionStorage.setItem(UTM_KEY, JSON.stringify(now));
    else return { ...now, ...JSON.parse(sessionStorage.getItem(UTM_KEY) ?? "{}") } as typeof now;
  } catch {}
  return now;
}

export function deviceType(): Lead["device"] {
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobi/i.test(ua))) return "tablet";
  return /Mobi|iPhone|Android/i.test(ua) ? "mobile" : "desktop";
}

/** The hidden fields every lead carries. */
export function leadMeta(lang: Locale) {
  const utm = readUtm();
  return {
    sourcePage: window.location.pathname + window.location.search,
    utmSource: utm.source,
    utmCampaign: utm.campaign,
    language: lang,
    device: deviceType(),
  };
}
