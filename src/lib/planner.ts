// Mutual Fund Planner engine, ported line for line from InvestKaro's own
// reference tool (mutual-fund-planner.html). Brief D-14: results must match
// that tool, so the maths here is deliberately left in its original shape
// (nominal monthly rate = annual / 12, investment at the start of the month).

import { xirr } from "./xirr";
import { MF } from "./assumptions";

export type Mode = "sip" | "step" | "lump" | "both" | "sipswp" | "lumpswp";
export type CatId = "large" | "flexi" | "mid" | "small";

export type PlanState = {
  mode: Mode;
  cat: CatId;
  sip: number;
  stepup: number;
  lump: number;
  years: number;
  swp: number;
  swpYears: number;
  swpStep: number;
  retWd: number;
  swpDelay: number;
  ret: number;
  infl: number;
  slab: number;
  viewYear: number;
  /** Show the results in today's money instead of future rupees (brief D-04). View only. */
  today: boolean;
};

export const PLAN_DEFAULTS: PlanState = {
  mode: "sip",
  cat: "large",
  sip: 5000,
  stepup: 10,
  lump: 500000,
  years: 15,
  swp: 50000,
  swpYears: 20,
  swpStep: 0,
  retWd: MF.retWd.value,
  swpDelay: 0,
  ret: MF.ret.value,
  infl: MF.infl.value,
  slab: 30,
  viewYear: 15,
  today: false,
};

/** Above this assumed return the amber warning shows (brief D-03). */
export const WARN_ABOVE = MF.warnAbove.value;

export const MODES: Mode[] = ["sip", "step", "lump", "both", "sipswp", "lumpswp"];

/* Historical figures are from a NIFTY TRI rolling-return study
   (Apr 2005 to Aug 2026). Defaults sit below the historical average on
   purpose: planning on the past average tends to disappoint.
   A holding period without a figure (undefined) is not shown. The 15-year
   column appears once InvestKaro sends its figures (brief D-02); none are
   invented here. */
export const RISK_YEARS = [1, 2, 3, 5, 7, 10, 15] as const;
type Risk = Partial<Record<(typeof RISK_YEARS)[number], number | null>>;
export type Cat = { id: CatId; def: number; hist: number; est?: boolean; risk: Risk };
export const CATS: Cat[] = [
  { id: "large", def: 12, hist: 12.5, risk: { 1: 25, 2: 14, 3: 6, 5: 4, 7: 0, 10: 0 } },
  { id: "flexi", def: 12.5, hist: 14.5, est: true, risk: { 1: 27, 2: 15, 3: 8, 5: 5, 7: 0, 10: 0 } },
  { id: "mid", def: 13, hist: 17.5, risk: { 1: null, 2: 19, 3: 12, 5: 6, 7: 0, 10: 0 } },
  { id: "small", def: 13, hist: 15.2, risk: { 1: null, 2: 25, 3: 22, 5: 8, 7: 4, 10: 0 } },
];
export const catOf = (S: PlanState) => CATS.find((c) => c.id === S.cat) ?? CATS[0];

/** Equity LTCG rate (fraction) and yearly exemption (₹), from assumptions.ts (brief D-09, D-13). */
export const LTCG_RATE = MF.ltcg.value / 100;
export const LTCG_FREE = MF.ltcgExempt.value;

export const hasSwp = (S: PlanState) => S.mode === "sipswp" || S.mode === "lumpswp";
export const hasSip = (S: PlanState) => S.mode === "sip" || S.mode === "step" || S.mode === "both" || S.mode === "sipswp";
export const hasLump = (S: PlanState) => S.mode === "lump" || S.mode === "both" || S.mode === "lumpswp";
/** Years in which money is actually being put in (a lumpsum sits from year 0). */
export const investYears = (S: PlanState) => Math.max(0, S.years || 0);
/** Growth-only years after contributions stop, before any withdrawal. */
const hasWait = (S: PlanState) => S.mode === "sip" || S.mode === "sipswp";
export const waitYears = (S: PlanState) => (hasWait(S) ? Math.max(0, S.swpDelay || 0) : 0);
/** Whole pre-withdrawal phase: investing years + waiting years. */
export const accYears = (S: PlanState) => investYears(S) + waitYears(S);
export const wdYears = (S: PlanState) => (hasSwp(S) ? Math.max(0, S.swpYears || 0) : 0);

export type Row = { y: number; bal: number; inv: number; wd: number; basis: number; tax: number };
type Flow = { m: number; a: number };

export type Sim = {
  rows: Row[];
  /** Money in (negative) and out (positive) by month, without the closing balance. */
  cash: Flow[];
  invested: number;
  withdrawn: number;
  final: number;
  totalMonths: number;
  accM: number;
  contribM: number;
  wdM: number;
  ranOutMonth: number | null;
  basis: number;
  taxOnWithdrawals: number;
  gainBooked: number;
  irr: number | null;
};

export function simulate(S: PlanState): Sim {
  const i = S.ret / 100 / 12;
  const iw = S.retWd / 100 / 12;
  const aM = Math.round(accYears(S) * 12),
    cM = Math.round(investYears(S) * 12);
  const wM = Math.round(wdYears(S) * 12),
    tot = aM + wM;
  const stepPct = S.mode === "step" ? S.stepup : 0;

  let bal = hasLump(S) ? S.lump : 0;
  let invested = bal;
  let sip = hasSip(S) ? S.sip : 0;
  let swp = wM > 0 ? S.swp : 0;
  let withdrawn = 0;
  let ranOutMonth: number | null = null;
  /* basis = cost of the units still held. Each withdrawal is part capital,
     part gain, in the same proportion as the folio, which is how a
     redemption is actually taxed. Realised gain is pooled year-wise. */
  let basis = bal,
    yrGain = 0,
    taxPaid = 0,
    gainBooked = 0;
  const flows: Flow[] = [];
  if (bal > 0) flows.push({ m: 0, a: -bal });

  const rows: Row[] = [{ y: 0, bal, inv: invested, wd: 0, basis, tax: 0 }];
  for (let m = 1; m <= tot; m++) {
    const inAcc = m <= aM;
    const paying = m <= cM;
    if (paying && sip > 0) {
      bal += sip;
      invested += sip;
      basis += sip;
      flows.push({ m: m - 1, a: -sip });
    }
    if (!inAcc && swp > 0) {
      const take = Math.min(swp, bal);
      if (take > 0) {
        let gPart = bal > 0 ? take * (1 - basis / bal) : 0;
        if (gPart < 0) gPart = 0;
        basis -= take - gPart;
        if (basis < 0) basis = 0;
        yrGain += gPart;
        gainBooked += gPart;
        bal -= take;
        withdrawn += take;
        flows.push({ m: m - 1, a: take });
      }
      if (take < swp - 0.5 && ranOutMonth === null) ranOutMonth = m;
    }
    bal *= 1 + (inAcc ? i : iw);
    if (bal < 0) bal = 0;
    if (m % 12 === 0) {
      if (paying && stepPct) sip *= 1 + stepPct / 100;
      if (!inAcc && S.swpStep) swp *= 1 + S.swpStep / 100;
      taxPaid += LTCG_RATE * Math.max(0, yrGain - LTCG_FREE);
      yrGain = 0;
      rows.push({ y: m / 12, bal, inv: invested, wd: withdrawn, basis, tax: taxPaid });
    }
  }
  const cash = flows.slice();
  if (bal > 0) flows.push({ m: tot, a: bal });

  return {
    rows,
    cash,
    invested,
    withdrawn,
    final: bal,
    totalMonths: tot,
    accM: aM,
    contribM: cM,
    wdM: wM,
    ranOutMonth,
    basis,
    taxOnWithdrawals: taxPaid,
    gainBooked,
    irr: xirr(flows),
  };
}

/** Equity LTCG: 12.5% on realised gains above ₹1.25 lakh in a year. */
export function taxAt(row: Row) {
  const held = Math.max(0, (row.bal || 0) - (row.basis || 0));
  const exit = LTCG_RATE * Math.max(0, held - LTCG_FREE);
  return { paid: row.tax || 0, exit, total: (row.tax || 0) + exit };
}

/** The same start amount and years as a step-up SIP, without the step-up (brief 10.1). */
export const flatTwin = (S: PlanState): PlanState => ({ ...S, mode: "sip", stepup: 0, swpDelay: 0 });

/**
 * The year rows in today's money (brief D-04, appendix A: real = nominal /
 * (1 + inflation)^years). Each rupee paid in or taken out is deflated by the
 * time at which it moves, the same way the policy comparison does it, so
 * invested and withdrawn are what those rupees were worth today. Tax paid is
 * deflated at the year it is paid, the exit tax at the row's year.
 */
export function realRows(S: PlanState, sim: Sim): Row[] {
  const d = 1 + S.infl / 100;
  const at = (m: number) => Math.pow(d, m / 12);
  return sim.rows.map((r, k) => {
    if (k === 0) return { ...r };
    let inv = 0,
      wd = 0,
      tax = 0;
    for (const f of sim.cash) {
      if (f.m >= r.y * 12) continue;
      if (f.a < 0) inv -= f.a / at(f.m);
      else wd += f.a / at(f.m);
    }
    for (let j = 1; j <= k; j++) tax += (sim.rows[j].tax - sim.rows[j - 1].tax) / Math.pow(d, sim.rows[j].y);
    const def = Math.pow(d, r.y);
    return { y: r.y, bal: r.bal / def, inv, wd, basis: r.basis / def, tax };
  });
}

/** Corpus on the day the first withdrawal is taken. */
export function corpusAtStart(S: PlanState, sim: Sim) {
  const r = sim.rows[Math.min(Math.round(accYears(S)), sim.rows.length - 1)];
  return r ? r.bal : 0;
}

/** The same cash pattern grown at a flat annual rate. */
export function growAt(S: PlanState, annPct: number) {
  const i = annPct / 100 / 12,
    aM = Math.round(accYears(S) * 12),
    cM = Math.round(investYears(S) * 12);
  let bal = hasLump(S) ? S.lump : 0;
  let sip = hasSip(S) ? S.sip : 0;
  const stepPct = S.mode === "step" ? S.stepup : 0;
  for (let m = 1; m <= aM; m++) {
    if (m <= cM && sip > 0) bal += sip;
    bal *= 1 + i;
    if (m % 12 === 0 && m <= cM && stepPct) sip *= 1 + stepPct / 100;
  }
  return bal;
}
/** FD at 6.5%, interest taxed each year at the slab. */
export const fdRate = (S: PlanState) => 6.5 * (1 - S.slab / 100);
export const fdCompare = (S: PlanState) => growAt(S, fdRate(S));
/** Traditional policy reference at 5%. */
export const licCompare = (S: PlanState) => growAt(S, 5.0);

/* ---- withdrawal-rate maths (same month order as simulate) ---- */
function wdFinalBal(C: number, W: number, months: number, rM: number, stepPct: number) {
  let bal = C,
    w = W;
  for (let m = 1; m <= months; m++) {
    const take = Math.min(w, bal);
    bal -= take;
    bal *= 1 + rM;
    if (bal < 0) bal = 0;
    if (m % 12 === 0 && stepPct) w *= 1 + stepPct / 100;
  }
  return bal;
}
/** Largest monthly withdrawal that still leaves `target` at the end. */
function solveWd(C: number, months: number, rM: number, stepPct: number, target: number) {
  if (C <= 0 || months <= 0) return 0;
  if (wdFinalBal(C, 0, months, rM, stepPct) <= target) return 0;
  let lo = 0,
    hi = C;
  for (let k = 0; k < 90; k++) {
    const mid = (lo + hi) / 2;
    if (wdFinalBal(C, mid, months, rM, stepPct) > target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
const floor500 = (x: number) => Math.max(0, Math.floor((x || 0) / 500) * 500);

export type Advice = { corpus: number; ideal: number; flat: number; max: number; idealRate: number; maxRate: number };
/** Three reference withdrawal levels for the corpus at hand. */
export function swpAdvice(S: PlanState, sim: Sim): Advice | null {
  const wY = wdYears(S);
  if (wY <= 0) return null;
  const C = corpusAtStart(S, sim);
  if (C <= 0) return null;
  const months = Math.round(wY * 12),
    rM = S.retWd / 100 / 12,
    st = S.swpStep;
  let ideal = solveWd(C, months, rM, st, C * Math.pow(1 + S.infl / 100, wY)); // corpus keeps real value
  let flat = solveWd(C, months, rM, st, C); // corpus flat in rupees
  let max = solveWd(C, months, rM, st, 0); // corpus just lasts
  ideal = floor500(ideal);
  flat = floor500(flat);
  max = floor500(max);
  return {
    corpus: C,
    ideal,
    flat,
    max,
    idealRate: C > 0 ? ((ideal * 12) / C) * 100 : 0,
    maxRate: C > 0 ? ((max * 12) / C) * 100 : 0,
  };
}

export function riskFor(S: PlanState, years: number) {
  const r = catOf(S).risk;
  let best: number | null = null;
  for (const k of RISK_YEARS) {
    const v = r[k];
    if (v === null || v === undefined) continue;
    if (k <= years) best = k;
  }
  if (best === null) best = 2;
  return { tenure: best, pct: r[best as keyof Risk] ?? 0 };
}
