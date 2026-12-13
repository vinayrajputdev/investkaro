// Mutual fund vs traditional policy engine, ported line for line from
// InvestKaro's own reference tool (lic-vs-mutual-fund.html). Brief E-01:
// the fund side gets the same cash on the same dates as the premiums, and
// pays out on the policy's dates (or its own SWP). Brief E-09: results must
// match that tool, including long monthly schedules.

import { xirr } from "./xirr";
import { MF } from "./assumptions";

export type Freq = "daily" | "monthly" | "quarterly" | "half" | "yearly" | "single";
export type Pay = "lump" | "yearly" | "both";
export type SwpMode = "match" | "custom" | "none";
export type SwpFreq = "monthly" | "yearly";

export type PolicyState = {
  plan: string;
  freq: Freq;
  prem: number;
  ppt: number;
  wait: number;
  gst: boolean;
  pay: Pay;
  yr: number;
  yrN: number;
  lump: number;
  lumpYr: number;
  docIrr: number;
  ret: number;
  retHi: number;
  retWd: number;
  infl: number;
  term: number;
  ltcg: boolean;
  swp: SwpMode;
  swpFreq: SwpFreq;
  swpWait: number;
  swpN: number;
  swpAmt: number;
  swpAuto: boolean;
  swpTouched: boolean;
  /** "Bad market" return for the optional three-path view (brief E-03). */
  retBad: number;
};

export const POLICY_DEFAULTS: PolicyState = {
  plan: "",
  freq: "yearly",
  prem: 100000,
  ppt: 12,
  wait: 8,
  gst: false,
  pay: "lump",
  yr: 100000,
  yrN: 20,
  lump: 2500000,
  lumpYr: 0,
  docIrr: 0,
  ret: MF.ret.value,
  retHi: 14,
  retWd: MF.retWd.value,
  infl: MF.infl.value,
  term: 0,
  ltcg: true,
  swp: "match",
  swpFreq: "yearly",
  swpWait: 0,
  swpN: 20,
  swpAmt: 100000,
  swpAuto: true,
  swpTouched: false,
  retBad: MF.ret.value - 4,
};

/** Above this assumed return the amber warning shows (brief D-03). */
export const WARN_ABOVE = MF.warnAbove.value;

export const FREQS: { id: Freq; n: number; per: number }[] = [
  { id: "daily", n: 365, per: 1 },
  { id: "monthly", n: 12, per: 1 },
  { id: "quarterly", n: 4, per: 3 },
  { id: "half", n: 2, per: 6 },
  { id: "yearly", n: 1, per: 12 },
  // Single premium: paid once, at the start (client feedback 13 Dec).
  { id: "single", n: 1, per: 12 },
];
export const PAYS: Pay[] = ["lump", "yearly", "both"];
export const SWPS: SwpMode[] = ["match", "custom", "none"];
export const SWPFS: SwpFreq[] = ["monthly", "yearly"];

/** Equity LTCG rate as a fraction, from assumptions.ts (brief D-13). This tool
   does not apply the yearly exemption, as in the original. */
export const LTCG_RATE = MF.ltcg.value / 100;

type Flow = { m: number; a: number; kind?: string };

const freqObj = (S: PolicyState) => FREQS.find((f) => f.id === S.freq) ?? FREQS[4];
export const annualPremium = (S: PolicyState) => S.prem * freqObj(S).n;
/** Premium paying term in years. A single premium counts as one year (paid at the start). */
export const pptOf = (S: PolicyState) => (S.freq === "single" ? 1 : S.ppt);
export const payoutYears = (S: PolicyState) => (S.pay === "lump" ? 0 : Math.max(0, Math.round(S.yrN)));
export const firstPayYear = (S: PolicyState) => Math.round(pptOf(S) + S.wait) + 1;
export function lumpYear(S: PolicyState) {
  if (S.lumpYr > 0) return Math.round(S.lumpYr);
  return Math.round(pptOf(S) + S.wait) + payoutYears(S);
}
export function termYears(S: PolicyState) {
  let t = Math.round(pptOf(S) + S.wait) + payoutYears(S);
  if (S.pay !== "yearly") t = Math.max(t, lumpYear(S));
  return Math.max(t, Math.round(pptOf(S)), 1);
}

/* ---- the fund's own withdrawal phase ---- */
const swpPer = (S: PolicyState) => (S.swpFreq === "monthly" ? 1 : 12);
export const swpStartYear = (S: PolicyState) => Math.round(pptOf(S)) + Math.round(S.swpWait);
export function swpYears(S: PolicyState) {
  if (S.swp === "none") return 0;
  if (S.swp === "match") return payoutYears(S);
  return Math.max(0, Math.round(S.swpN));
}
export function swpEndYear(S: PolicyState) {
  if (S.swp !== "custom") return termYears(S);
  return swpStartYear(S) + swpYears(S);
}
/** Both sides are always measured over the same window. */
export const horizon = (S: PolicyState) => Math.max(termYears(S), S.swp === "custom" ? swpEndYear(S) : 0, 1);

/** Every rupee the fund is asked to pay out, as {m, a}. */
function swpSchedule(S: PolicyState, amt: number): Flow[] {
  if (S.swp === "none") return [];
  if (S.swp === "match") return payoutSchedule(S);
  const out: Flow[] = [],
    per = swpPer(S),
    n = swpYears(S) * (12 / per);
  const startM = swpStartYear(S) * 12;
  for (let k = 1; k <= n; k++) out.push({ m: startM + k * per, a: amt, kind: "s" });
  return out;
}

/** Every premium instalment, as {m: month index from start, a: rupees}. */
export function premSchedule(S: PolicyState): Flow[] {
  const f = freqObj(S),
    out: Flow[] = [];
  const base = S.freq === "daily" ? (S.prem * 365) / 12 : S.prem;
  if (S.freq === "single") return [{ m: 0, a: S.prem * (S.gst ? 1.045 : 1) }];
  const totM = Math.round(pptOf(S) * 12);
  for (let m = 0; m < totM; m++) {
    if (m % f.per !== 0) continue;
    const g = S.gst ? (m < 12 ? 1.045 : 1.0225) : 1;
    out.push({ m, a: base * g });
  }
  return out;
}
/** Every rupee the policy pays back, as {m, a, kind}. */
export function payoutSchedule(S: PolicyState): Flow[] {
  const out: Flow[] = [];
  if (S.pay !== "lump") {
    for (let k = 1; k <= payoutYears(S); k++) out.push({ m: (Math.round(pptOf(S) + S.wait) + k) * 12, a: S.yr, kind: "y" });
  }
  if (S.pay !== "yearly" && S.lump > 0) out.push({ m: lumpYear(S) * 12, a: S.lump, kind: "l" });
  out.sort((a, b) => a.m - b.m);
  return out;
}
const sumA = (arr: Flow[]) => arr.reduce((t, f) => t + f.a, 0);
function realValue(S: PolicyState, arr: Flow[]) {
  let t = 0;
  const d = 1 + S.infl / 100;
  for (const f of arr) t += f.a / Math.pow(d, f.m / 12);
  return t;
}

/* ================= policy side ================= */
export type PolicyResult = {
  prem: Flow[];
  pay: Flow[];
  paid: number;
  got: number;
  real: number;
  realPaid: number;
  irr: number | null;
};
export function licCalc(S: PolicyState): PolicyResult {
  const prem = premSchedule(S),
    pay = payoutSchedule(S);
  const flows: Flow[] = [];
  prem.forEach((p) => flows.push({ m: p.m, a: -p.a }));
  pay.forEach((p) => flows.push({ m: p.m, a: p.a }));
  flows.sort((a, b) => a.m - b.m);
  return {
    prem,
    pay,
    paid: sumA(prem),
    got: sumA(pay),
    real: realValue(S, pay),
    realPaid: realValue(S, prem),
    irr: xirr(flows),
  };
}

/* ================= mutual fund side ================= */
export type MfRow = { y: number; prem: number; pay: number; inv: number; wd: number; bal: number };
export type MfResult = {
  ret: number;
  rows: MfRow[];
  bal: number;
  netLeft: number;
  exitTax: number;
  tax: number;
  inHand: number;
  invested: number;
  termPaid: number;
  total: number;
  short: number;
  extra: number;
  real: number;
  irr: number | null;
  months: number;
  years: number;
  firstWdM: number;
  perWd: number;
};

/* Same money leaves the pocket on the same dates as the premium. A term
   plan (if any) is paid first, the rest is invested. The SIP stops when
   the premium would have stopped; after that the fund either mirrors the
   policy's payouts or runs its own SWP. */
export function mfCalc(S0: PolicyState, annRet: number, mode?: SwpMode, amt?: number): MfResult {
  const S = mode ? { ...S0, swp: mode } : S0;
  const wd = swpSchedule(S, typeof amt === "number" ? amt : S.swpAmt);
  const T = Math.max(horizon(S), wd.length ? Math.ceil(wd[wd.length - 1].m / 12) : 1);
  const months = T * 12;
  const prem = premSchedule(S);
  const pm: Record<number, number> = {},
    qm: Record<number, number> = {};
  prem.forEach((p) => (pm[p.m] = (pm[p.m] || 0) + p.a));
  wd.forEach((p) => (qm[p.m] = (qm[p.m] || 0) + p.a));
  const firstPayM = wd.length ? wd[0].m : months + 1;
  const drawPhase = wd.length > 0;

  let bal = 0,
    cost = 0,
    tax = 0,
    inHand = 0,
    short = 0,
    extra = 0,
    invested = 0,
    termPaid = 0;
  const rows: MfRow[] = [],
    flows: Flow[] = [],
    got: Flow[] = [];
  let yInv = 0,
    yWd = 0,
    yPrem = 0,
    yPay = 0;

  for (let m = 1; m <= months; m++) {
    const s = m - 1;
    const out = pm[s] || 0;
    const tp = S.term > 0 ? S.term / 12 : 0;
    yPrem += out;
    if (out > 0) flows.push({ m: s, a: -out });
    termPaid += tp;
    const net = out - tp;
    if (net >= 0) {
      bal += net;
      cost += net;
      invested += net;
      yInv += net;
    } else {
      const need = -net,
        take = Math.min(need, bal);
      if (take > 0) {
        const g0 = Math.max(0, 1 - cost / bal);
        cost -= cost * (take / bal);
        bal -= take;
        if (S.ltcg) tax += LTCG_RATE * g0 * take;
      }
      if (take < need) {
        extra += need - take;
        flows.push({ m: s, a: -(need - take) });
      }
    }
    const i = drawPhase && m > firstPayM ? S.retWd / 1200 : annRet / 1200;
    bal *= 1 + i;

    const want = qm[m] || 0;
    let wdNet = 0;
    if (want > 0) {
      yPay += want;
      const gf = bal > 0 ? Math.max(0, 1 - cost / bal) : 0;
      let gross = S.ltcg ? want / (1 - LTCG_RATE * gf) : want;
      if (gross > bal) {
        short += want - bal * (1 - (S.ltcg ? LTCG_RATE * gf : 0));
        gross = bal;
      }
      const tx = S.ltcg ? LTCG_RATE * gf * gross : 0;
      wdNet = gross - tx;
      cost -= bal > 0 ? cost * (gross / bal) : 0;
      bal -= gross;
      if (bal < 0) bal = 0;
      tax += tx;
      inHand += wdNet;
      yWd += wdNet;
      flows.push({ m, a: wdNet });
      got.push({ m, a: wdNet });
    }

    if (m % 12 === 0) {
      rows.push({ y: m / 12, prem: yPrem, pay: yPay, inv: yInv, wd: yWd, bal });
      yPrem = 0;
      yPay = 0;
      yInv = 0;
      yWd = 0;
    }
  }

  const gainLeft = Math.max(0, bal - cost);
  const exitTax = S.ltcg ? LTCG_RATE * gainLeft : 0;
  const netLeft = bal - exitTax;
  if (netLeft > 0) {
    flows.push({ m: months, a: netLeft });
    got.push({ m: months, a: netLeft });
  }

  return {
    ret: annRet,
    rows,
    bal,
    netLeft,
    exitTax,
    tax: tax + exitTax,
    inHand,
    invested,
    termPaid,
    total: inHand + netLeft,
    short,
    extra,
    real: realValue(S, got),
    irr: xirr(flows),
    months,
    years: T,
    firstWdM: wd.length ? wd[0].m : 0,
    perWd: wd.length ? wd[0].a : 0,
  };
}

/** Per-instalment amount that empties the fund exactly at the end of the SWP. */
function solveSwpAmt(S: PolicyState, annRet: number) {
  if (S.swp !== "custom" || swpYears(S) <= 0) return 0;
  const probe = mfCalc(S, annRet, "none", 0);
  let lo = 0,
    hi = Math.max(1000, probe.bal);
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2,
      r = mfCalc(S, annRet, "custom", mid);
    if (r.netLeft > 1 && r.short <= 0) lo = mid;
    else hi = mid;
  }
  const step = swpPer(S) === 1 ? 100 : 1000;
  return Math.max(0, Math.floor(lo / step) * step);
}
export function swpAmtFor(S: PolicyState, annRet: number) {
  if (S.swp !== "custom") return 0;
  return S.swpAuto ? solveSwpAmt(S, annRet) : S.swpAmt;
}

/** Yearly income a corpus can pay for n years at retWd, exhausting at the end. */
export function annuityPay(S: PolicyState, C: number, n: number) {
  const r = S.retWd / 100;
  if (n <= 0 || C <= 0) return 0;
  if (r === 0) return C / n;
  return (C * r) / (1 - Math.pow(1 + r, -n));
}

/* ---- bad / normal / good market (brief E-03) ---- */
export type Scenario = MfResult & { key: "bad" | "normal" | "good" };
/**
 * Three fund paths beside the policy: the "bad market" return, the main
 * return and the higher return. All three draw the same amount as the main
 * plan (`amt`), so only the market changes.
 */
export function scenarios(S: PolicyState, amt: number): Scenario[] {
  const keys = ["bad", "normal", "good"] as const;
  return [S.retBad, S.ret, S.retHi].map((r, k) => ({ ...mfCalc(S, r, S.swp, amt), key: keys[k] }));
}
