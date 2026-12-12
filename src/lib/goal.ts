// Goal planner maths (brief 10.1, appendix A "Goal SIP needed").
// Uses the Mutual Fund Planner's own convention (src/lib/planner.ts):
// monthly rate = annual % / 12 / 100, money goes in at the start of each
// month, a step-up applies every 12 months. So an answer from here, typed
// into the planner, grows back to the goal amount (see goal.test.ts).

import { MF } from "./assumptions";
import * as P from "./planner";

export type GoalId = "education" | "retirement" | "house" | "marriage" | "custom";

/** Starting figures when a goal tile is picked. The visitor changes them. */
export const GOALS: { id: GoalId; cost: number; years: number }[] = [
  { id: "education", cost: 2500000, years: 15 },
  { id: "retirement", cost: 20000000, years: 25 },
  { id: "house", cost: 5000000, years: 10 },
  { id: "marriage", cost: 2000000, years: 18 },
  // Shown as "Wealth creation" (client feedback 12 Dec); the id stays so saved inputs still load.
  { id: "custom", cost: 5000000, years: 15 },
];

export type GoalState = {
  goal: GoalId;
  /** What the goal costs today, ₹. */
  cost: number;
  years: number;
  /** Inflation, % a year. */
  infl: number;
  /** Money already set aside for this goal, ₹. */
  saved: number;
  cat: P.CatId;
  /** Expected return, % a year. */
  ret: number;
  /** Yearly step-up for the step-up SIP answer, %. */
  stepup: number;
};

export const GOAL_DEFAULTS: GoalState = {
  goal: "education",
  cost: 2500000,
  years: 15,
  infl: MF.infl.value,
  saved: 0,
  cat: "large",
  ret: MF.ret.value,
  stepup: 10,
};

const mRate = (annualPct: number) => annualPct / 100 / 12;
const monthsOf = (years: number) => Math.max(0, Math.round((years || 0) * 12));

/** Future cost = today's cost × (1 + inflation)^years (yearly compounding, appendix A). */
export const futureCost = (cost: number, inflPct: number, years: number) => (cost || 0) * Math.pow(1 + (inflPct || 0) / 100, years || 0);

/** A one-off amount after `months` at the planner's monthly rate. */
export const growLump = (amt: number, retPct: number, months: number) => (amt || 0) * Math.pow(1 + mRate(retPct), months);

/**
 * What ₹1 a month grows to: invested at the start of each month, raised by
 * `stepPct` every 12 months. Same month order as P.simulate. With no step-up
 * this equals ((1+i)^n − 1) / i × (1+i).
 */
export function sipFactor(retPct: number, months: number, stepPct = 0) {
  const i = mRate(retPct);
  let bal = 0,
    sip = 1;
  for (let m = 1; m <= months; m++) {
    bal += sip;
    bal *= 1 + i;
    if (m % 12 === 0 && stepPct) sip *= 1 + stepPct / 100;
  }
  return bal;
}

export type GoalRow = {
  y: number;
  /** Total put in so far (savings + SIP), flat SIP route. */
  inv: number;
  /** Value at the end of the year, flat SIP route. */
  bal: number;
  /** The same value in today's money (brief D-04). */
  real: number;
  /** Monthly SIP in this year on the step-up route. */
  stepSip: number;
};

export type GoalResult = {
  months: number;
  future: number;
  /** Existing savings grown at the expected return to the goal date. */
  savedFuture: number;
  /** What is still needed at the goal date after the savings. */
  gap: number;
  sipFlat: number;
  /** First-year monthly amount of the step-up SIP. */
  sipStep: number;
  /** Monthly amount in the last year of the step-up SIP. */
  sipStepLast: number;
  /** Extra lump sum needed today, on top of the savings. */
  lump: number;
  investedFlat: number;
  investedStep: number;
  investedLump: number;
  /** Value at the goal date on the flat SIP route (= future cost when there is a gap). */
  endValue: number;
  /** Gain on the flat SIP route at the goal date. */
  gain: number;
  /** Estimated LTCG if everything is redeemed in one financial year (brief D-09). */
  tax: number;
  rows: GoalRow[];
};

/** Equity LTCG estimate on a gain booked in one financial year. */
export const ltcgOn = (gain: number) => (MF.ltcg.value / 100) * Math.max(0, gain - MF.ltcgExempt.value);

export function solveGoal(S: GoalState): GoalResult {
  const n = monthsOf(S.years);
  const i = mRate(S.ret);
  const future = futureCost(S.cost, S.infl, S.years);
  const savedFuture = growLump(S.saved, S.ret, n);
  const gap = Math.max(0, future - savedFuture);

  const fFlat = sipFactor(S.ret, n, 0);
  const fStep = sipFactor(S.ret, n, S.stepup);
  const sipFlat = gap > 0 && fFlat > 0 ? gap / fFlat : 0;
  const sipStep = gap > 0 && fStep > 0 ? gap / fStep : 0;
  const lump = gap / Math.pow(1 + i, n);

  /* year rows for the flat SIP route, month by month as in P.simulate */
  const defl = (y: number) => Math.pow(1 + (S.infl || 0) / 100, y);
  let bal = S.saved || 0,
    inv = bal,
    stepSip = sipStep,
    investedStep = S.saved || 0;
  const rows: GoalRow[] = [{ y: 0, inv, bal, real: bal, stepSip: 0 }];
  for (let m = 1; m <= n; m++) {
    bal += sipFlat;
    inv += sipFlat;
    investedStep += stepSip;
    bal *= 1 + i;
    if (m % 12 === 0) {
      rows.push({ y: m / 12, inv, bal, real: bal / defl(m / 12), stepSip });
      if (S.stepup) stepSip *= 1 + S.stepup / 100;
    }
  }
  const sipStepLast = rows.length > 1 ? rows[rows.length - 1].stepSip : sipStep;
  const endValue = rows[rows.length - 1].bal;
  const investedFlat = (S.saved || 0) + sipFlat * n;
  const gain = endValue - investedFlat;

  return {
    months: n,
    future,
    savedFuture,
    gap,
    sipFlat,
    sipStep,
    sipStepLast,
    lump,
    investedFlat,
    investedStep,
    investedLump: (S.saved || 0) + lump,
    endValue,
    gain,
    tax: ltcgOn(gain),
    rows,
  };
}

/** Risk-by-holding-period figure for the chosen category and goal horizon (planner data). */
export const goalRisk = (S: GoalState) => P.riskFor({ ...P.PLAN_DEFAULTS, cat: S.cat }, S.years);
export const goalCat = (S: GoalState) => P.CATS.find((c) => c.id === S.cat) ?? P.CATS[0];

/* ---- "Check this in the Mutual Fund Planner" ---- */

export type PlannerCheck = "flat" | "step" | "lump";

/**
 * Planner inputs that reproduce one of the answers. Amounts are rounded up
 * to the next rupee, so the planner shows the goal amount or a little more.
 * The step-up route has no lump sum in the planner, so it is offered only
 * when nothing is saved yet.
 */
export function plannerState(S: GoalState, r: GoalResult, kind: PlannerCheck): P.PlanState {
  const base: P.PlanState = {
    ...P.PLAN_DEFAULTS,
    cat: S.cat,
    years: S.years,
    ret: S.ret,
    infl: S.infl,
    swpDelay: 0,
    viewYear: S.years,
  };
  if (kind === "lump") return { ...base, mode: "lump", lump: Math.ceil((S.saved || 0) + r.lump) };
  if (kind === "step") return { ...base, mode: "step", sip: Math.ceil(r.sipStep), stepup: S.stepup };
  return S.saved > 0 ? { ...base, mode: "both", sip: Math.ceil(r.sipFlat), lump: S.saved } : { ...base, mode: "sip", sip: Math.ceil(r.sipFlat) };
}

/** Same encoding as kit.tsx's shareable URL (?d= is base64url of the JSON). */
export function encodeD(state: object) {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const plannerHref = (lang: string, S: GoalState, r: GoalResult, kind: PlannerCheck) =>
  `/${lang}/calculators/mutual-fund-planner/results?d=${encodeD(plannerState(S, r, kind))}`;
