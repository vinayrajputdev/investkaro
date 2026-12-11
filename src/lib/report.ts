// PDF report helpers shared by every calculator (brief Module F).

import type { Locale } from "@/i18n";
import type { CalcKey } from "@/components/calc/registry";

/** Language(s) a report is printed in (brief F-04). */
export type ReportLang = Locale | "both";

/** The enquiry-form interest a calculator's "Discuss this plan" pre-ticks (brief D-11, E-10). */
export const CALC_INTEREST: Record<CalcKey, string> = {
  planner: "sip",
  goal: "goal",
  inflation: "goal",
  compare: "policy",
  fixed: "review",
};

/** Brief F-05: InvestKaro_<Calc>_<DDMMYYYY>. */
export function reportFileName(file: string, d = new Date()) {
  const p2 = (n: number) => String(n).padStart(2, "0");
  return `${file}_${p2(d.getDate())}${p2(d.getMonth() + 1)}${d.getFullYear()}`;
}

/** Window event that tells the report cover whom the report is prepared for (brief F-05). */
export const PREPARED_EVENT = "ik:prepared-for";
export const setPreparedFor = (name: string) => window.dispatchEvent(new CustomEvent<string>(PREPARED_EVENT, { detail: name.trim() }));

export type ReportLog = {
  /** Missing only if a calculator has not passed `calc` to ActionBar yet. */
  calc?: CalcKey;
  lang: ReportLang;
  /** ISO date, yyyy-mm-dd. */
  date: string;
  /** True when the download came with a lead (the lead itself is sent separately). */
  lead?: boolean;
};

/**
 * Brief F-10: one entry per generated PDF, for analytics. Stand-in until a
 * backend exists: it only logs in development. Never put personal data here.
 */
export function logReport(entry: ReportLog) {
  if (process.env.NODE_ENV !== "production") console.debug("[report]", entry);
  // Backend: POST entry to the analytics endpoint here (fire and forget).
}
