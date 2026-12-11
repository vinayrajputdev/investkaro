// Inflation calculator maths (brief 10.1, appendix A "Inflation adjustment").
// Prices compound once a year: future cost = amount × (1 + inflation)^years,
// today's value = amount / (1 + inflation)^years.

import { MF } from "./assumptions";

export type InflMode = "future" | "today";
export const INFL_MODES: InflMode[] = ["future", "today"];

export type InflState = {
  /** future = what today's amount will cost later; today = what a future amount is worth now. */
  mode: InflMode;
  amount: number;
  years: number;
  /** Inflation, % a year. */
  infl: number;
};

export const INFL_DEFAULTS: InflState = { mode: "future", amount: 100000, years: 10, infl: MF.infl.value };

export type InflRow = {
  y: number;
  /** Price multiplier after y years: (1 + inflation)^y. */
  factor: number;
  /** Future mode: cost of today's amount in year y. Today mode: today's value of the amount if received in year y. */
  value: number;
};

export type InflResult = {
  answer: number;
  /** answer − amount: the rise in cost (future mode) or the value lost (today mode, negative). */
  change: number;
  changePct: number;
  factor: number;
  /** Years for prices to double at this rate, or null at 0%. */
  doubling: number | null;
  rows: InflRow[];
};

export const priceFactor = (inflPct: number, years: number) => Math.pow(1 + (inflPct || 0) / 100, years || 0);

export function inflate(S: InflState): InflResult {
  const years = Math.max(0, Math.round(S.years || 0));
  const amt = S.amount || 0;
  const rows: InflRow[] = [];
  for (let y = 0; y <= years; y++) {
    const factor = priceFactor(S.infl, y);
    rows.push({ y, factor, value: S.mode === "future" ? amt * factor : amt / factor });
  }
  const last = rows[rows.length - 1];
  const change = last.value - amt;
  const g = 1 + (S.infl || 0) / 100;
  return {
    answer: last.value,
    change,
    changePct: amt > 0 ? (change / amt) * 100 : 0,
    factor: last.factor,
    doubling: g > 1 ? Math.log(2) / Math.log(g) : null,
    rows,
  };
}

/** "2026-12-01" → "1 Dec 2026" / "1 दिस॰ 2026", for "as of" labels (brief E-07). UTC, so server and browser agree. */
export const asOfDate = (iso: string, lang: "en" | "hi") =>
  new Date(iso).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
