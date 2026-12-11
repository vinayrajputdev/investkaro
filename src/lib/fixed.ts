// Mutual fund vs fixed-income products (brief module E, table 11.1):
// bank FD, RD, PPF, post office schemes (NSC, KVP, SCSS, MIS), gold and a
// savings account, one at a time or several together.
//
// Conventions (brief appendix A, E-01, E-04):
// - Money goes in at the start of a month; month index m = 0 is "today".
// - Fund side: monthly rate = annual % / 12 / 100, exactly like the planner.
//   Where the product pays an income (SCSS, MIS), the fund pays out the same
//   gross amount on the same dates (an SWP), the way src/lib/policy.ts mirrors
//   a policy's payouts; after the first payout it earns the withdrawal-phase
//   rate, as in policy.ts.
// - FD, RD, savings: interest compounds FD_COMPOUNDING_PER_YEAR times a year.
//   PPF: interest worked out monthly on the balance, credited once a year.
//   NSC, gold: compound yearly. KVP: doubles in KVP_MONTHS.
// - Tax: interest is taxed every year at the visitor's slab and that tax is
//   paid in the same year (out of pocket, so the deposit itself is untouched).
//   PPF is tax-free (EEE). Gold: 12.5% on gains held over 24 months, slab
//   otherwise. Fund: equity LTCG at MF.ltcg on gains above MF.ltcgExempt in a
//   year, an estimate.

import { xirr } from "./xirr";
import { FD_COMPOUNDING_PER_YEAR, KVP_MONTHS, MF, PO_TERM_YEARS, PPF_YEARS, RATES } from "./assumptions";

export type Kind = "fd" | "rd" | "ppf" | "po" | "gold" | "sav" | "multi";
export type How = "monthly" | "lump";
export type Po = "nsc" | "kvp" | "scss" | "mis";
export type RdSrc = "bank" | "po";
/** A fixed-income product (Option A). */
export type Prod = "fd" | "rd" | "poRd" | "ppf" | "nsc" | "kvp" | "scss" | "mis" | "gold" | "sav";

export type FixedState = {
  kind: Kind;
  how: How;
  monthly: number;
  lump: number;
  years: number;
  rdSrc: RdSrc;
  rdYears: number;
  yearly: number;
  ppfYears: number;
  po: Po;
  poAmt: number;
  rFd: number;
  rRd: number;
  rPoRd: number;
  rPpf: number;
  rNsc: number;
  rKvp: number;
  rScss: number;
  rMis: number;
  rGold: number;
  rSav: number;
  slab: number;
  ret: number;
  retLo: number;
  retHi: number;
  retWd: number;
  infl: number;
};

export const FIXED_DEFAULTS: FixedState = {
  kind: "fd",
  how: "lump",
  monthly: 10000,
  lump: 500000,
  years: 10,
  rdSrc: "bank",
  rdYears: 5,
  yearly: 150000,
  ppfYears: PPF_YEARS,
  po: "nsc",
  poAmt: 500000,
  rFd: RATES.fd.value,
  rRd: RATES.rd.value,
  rPoRd: RATES.poRd.value,
  rPpf: RATES.ppf.value,
  rNsc: RATES.nsc.value,
  rKvp: RATES.kvp.value,
  rScss: RATES.scss.value,
  rMis: RATES.mis.value,
  rGold: RATES.gold.value,
  rSav: RATES.savings.value,
  slab: 30,
  ret: MF.ret.value,
  retLo: MF.ret.value - 4,
  retHi: MF.ret.value + 2,
  retWd: MF.retWd.value,
  infl: MF.infl.value,
};

export const KINDS: Kind[] = ["fd", "rd", "ppf", "po", "gold", "sav", "multi"];
export const HOWS: How[] = ["monthly", "lump"];
export const POS: Po[] = ["nsc", "kvp", "scss", "mis"];
export const RDSRCS: RdSrc[] = ["bank", "po"];
export const PPF_TERMS = [PPF_YEARS, PPF_YEARS + 5, PPF_YEARS + 10, PPF_YEARS + 15];

/** PPF deposit limit a year (₹), and post office deposit limits. */
export const PPF_MAX = 150000;
export const PPF_MIN = 500;
export const SCSS_MAX = 3000000;
/** MIS: ₹9 lakh in a single account, ₹15 lakh joint. */
export const MIS_MAX = 1500000;
export const MIS_MAX_SINGLE = 900000;
/** Gold held over 24 months: 12.5% (s.112, no indexation), same rate as equity LTCG. */
export const GOLD_LT_MONTHS = 24;
export const GOLD_LTCG = MF.ltcg.value;

/** Which state field holds each product's rate, and its reference in assumptions.ts. */
export const RATE_KEY: Record<Prod, keyof FixedState> = {
  fd: "rFd",
  rd: "rRd",
  poRd: "rPoRd",
  ppf: "rPpf",
  nsc: "rNsc",
  kvp: "rKvp",
  scss: "rScss",
  mis: "rMis",
  gold: "rGold",
  sav: "rSav",
};
export const RATE_REF = {
  fd: RATES.fd,
  rd: RATES.rd,
  poRd: RATES.poRd,
  ppf: RATES.ppf,
  nsc: RATES.nsc,
  kvp: RATES.kvp,
  scss: RATES.scss,
  mis: RATES.mis,
  gold: RATES.gold,
  sav: RATES.savings,
} as const;
export const rateOf = (S: FixedState, p: Prod) => S[RATE_KEY[p]] as number;

/** Tax treatment of each product's growth. */
export const TAX: Record<Prod, "slab" | "free" | "gold"> = {
  fd: "slab",
  rd: "slab",
  poRd: "slab",
  ppf: "free",
  nsc: "slab",
  kvp: "slab",
  scss: "slab",
  mis: "slab",
  gold: "gold",
  sav: "slab",
};

/** Months for KVP to double at a given rate. 115 months at 7.5%. */
export function kvpMonths(rate: number) {
  if (rate === RATES.kvp.value) return KVP_MONTHS;
  if (rate <= 0) return 600;
  return Math.max(12, Math.round((12 * Math.log(2)) / Math.log(1 + rate / 100)));
}

export type Flow = { m: number; a: number };

/* ================= cash plan ================= */

/** The product Option A stands for, given the choice in step 1. */
export function prodOf(S: FixedState): Prod {
  switch (S.kind) {
    case "fd":
      return "fd";
    case "rd":
      return S.rdSrc === "po" ? "poRd" : "rd";
    case "ppf":
      return "ppf";
    case "po":
      return S.po;
    case "gold":
      return "gold";
    case "sav":
      return "sav";
    default:
      return S.how === "monthly" ? "rd" : "fd";
  }
}

/** Is the money monthly, yearly or once? */
export function pattern(S: FixedState): "monthly" | "yearly" | "lump" {
  if (S.kind === "rd") return "monthly";
  if (S.kind === "ppf") return "yearly";
  if (S.kind === "po") return "lump";
  return S.how;
}

/** Length of the comparison, in months. */
export function horizonMonths(S: FixedState) {
  switch (S.kind) {
    case "rd":
      return 12 * (S.rdSrc === "po" ? 5 : Math.max(1, Math.round(S.rdYears)));
    case "ppf":
      return 12 * Math.max(PPF_YEARS, Math.round(S.ppfYears));
    case "po":
      return S.po === "kvp" ? kvpMonths(S.rKvp) : 12 * PO_TERM_YEARS[S.po];
    default:
      return 12 * Math.max(1, Math.round(S.years));
  }
}

/** Every rupee put in, as {m: month it goes in, a: rupees}. */
export function deposits(S: FixedState): Flow[] {
  const N = horizonMonths(S);
  const p = pattern(S);
  if (p === "monthly") return Array.from({ length: N }, (_, m) => ({ m, a: S.monthly }));
  if (p === "yearly") return Array.from({ length: N / 12 }, (_, k) => ({ m: 12 * k, a: Math.min(PPF_MAX, S.yearly) }));
  return [{ m: 0, a: S.kind === "po" ? poAmount(S) : S.lump }];
}

/** Post office deposit, held inside each scheme's limit. */
export function poAmount(S: FixedState) {
  if (S.po === "scss") return Math.min(SCSS_MAX, S.poAmt);
  if (S.po === "mis") return Math.min(MIS_MAX, S.poAmt);
  return S.poAmt;
}

/** Income an SCSS / MIS deposit pays out: {m: end of month m, a}. Empty for other products. */
export function payoutSchedule(p: Prod, amount: number, rate: number, N: number): Flow[] {
  if (p !== "scss" && p !== "mis") return [];
  const every = p === "scss" ? 3 : 1;
  const a = (amount * rate) / 100 / (12 / every);
  const out: Flow[] = [];
  for (let m = every; m <= N; m += every) out.push({ m, a });
  return out;
}

/* ================= results ================= */

export type YRow = {
  /** month this row ends on (12, 24, ... and the last month) */
  m: number;
  /** put in during this year */
  inv: number;
  /** value held at the end of the year, before exit tax */
  bal: number;
  /** income paid out during this year */
  pay: number;
  /** tax paid for this year */
  tax: number;
};

export type Side = {
  months: number;
  paid: number;
  /** what is left at the end (maturity / fund value), before any exit tax */
  final: number;
  /** income paid out along the way, gross */
  payouts: number;
  /** payouts + final */
  received: number;
  tax: number;
  /** received - tax */
  net: number;
  irrPre: number | null;
  irrPost: number | null;
  /** net, in today's money */
  real: number;
  rows: YRow[];
  /** fund only: income the fund could not pay because it ran dry */
  short: number;
};

const deflate = (a: number, m: number, infl: number) => a / Math.pow(1 + infl / 100, m / 12);

/** Monthly growth factor of a product's balance. */
export function monthlyFactor(p: Prod, rate: number) {
  const r = rate / 100;
  switch (p) {
    case "fd":
    case "rd":
    case "poRd":
    case "sav": {
      const k = FD_COMPOUNDING_PER_YEAR;
      return Math.pow(1 + r / k, k / 12);
    }
    case "kvp":
      return Math.pow(2, 1 / kvpMonths(rate));
    case "scss":
    case "mis":
      return 1;
    default:
      return Math.pow(1 + r, 1 / 12);
  }
}

/** Option A: a fixed-income product fed with the given deposits for N months. */
export function fixedSide(p: Prod, rate: number, deps: Flow[], N: number, slab: number, infl: number): Side {
  const depAt: Record<number, number> = {};
  deps.forEach((d) => (depAt[d.m] = (depAt[d.m] || 0) + d.a));
  const principal = deps.reduce((t, d) => t + d.a, 0);
  const pays = payoutSchedule(p, principal, rate, N);
  const payAt: Record<number, number> = {};
  pays.forEach((f) => (payAt[f.m] = (payAt[f.m] || 0) + f.a));
  const g = monthlyFactor(p, rate);
  const taxMode = TAX[p];
  const sl = slab / 100;

  let bal = 0,
    paid = 0,
    payouts = 0,
    tax = 0,
    yInt = 0,
    yInv = 0,
    yPay = 0,
    yTax = 0,
    ppfPend = 0,
    real = 0;
  const pre: Flow[] = [],
    post: Flow[] = [],
    rows: YRow[] = [];

  for (let m = 1; m <= N; m++) {
    const d = depAt[m - 1] || 0;
    if (d > 0) {
      bal += d;
      paid += d;
      yInv += d;
      pre.push({ m: m - 1, a: -d });
      post.push({ m: m - 1, a: -d });
    }
    if (p === "ppf") {
      // PPF: interest on the month's balance at rate / 12, credited at the year end.
      ppfPend += (bal * rate) / 1200;
      if (m % 12 === 0 || m === N) {
        bal += ppfPend;
        yInt += ppfPend;
        ppfPend = 0;
      }
    } else {
      const before = bal;
      bal *= g;
      yInt += bal - before;
    }
    const pay = payAt[m] || 0;
    if (pay > 0) {
      payouts += pay;
      yPay += pay;
      yInt += pay;
      pre.push({ m, a: pay });
      post.push({ m, a: pay });
      real += deflate(pay, m, infl);
    }
    if (m % 12 === 0 || m === N) {
      if (taxMode === "slab") yTax = sl * yInt;
      if (yTax > 0) {
        tax += yTax;
        post.push({ m, a: -yTax });
        real -= deflate(yTax, m, infl);
      }
      rows.push({ m, inv: yInv, bal, pay: yPay, tax: yTax });
      yInt = 0;
      yInv = 0;
      yPay = 0;
      yTax = 0;
    }
  }

  // Gold: tax only when sold. Each purchase is long-term if held over 24 months.
  let exitTax = 0;
  if (taxMode === "gold") {
    for (const d of deps) {
      const held = N - d.m;
      const gain = d.a * (Math.pow(g, held) - 1);
      exitTax += gain * (held > GOLD_LT_MONTHS ? GOLD_LTCG / 100 : sl);
    }
    if (exitTax > 0) {
      tax += exitTax;
      rows[rows.length - 1].tax += exitTax;
    }
  }

  const final = bal;
  pre.push({ m: N, a: final });
  post.push({ m: N, a: final - exitTax });
  real += deflate(final - exitTax, N, infl);
  const received = payouts + final;
  return {
    months: N,
    paid,
    final,
    payouts,
    received,
    tax,
    net: received - tax,
    irrPre: xirr(pre),
    irrPost: xirr(post),
    real,
    rows,
    short: 0,
  };
}

/**
 * Option B: a mutual fund with the same deposits on the same dates, paying out
 * the same income on the same dates (SWP) when the product pays one.
 */
export function mfSide(deps: Flow[], N: number, ret: number, infl: number, pays: Flow[] = [], retWd = ret): Side {
  const depAt: Record<number, number> = {};
  deps.forEach((d) => (depAt[d.m] = (depAt[d.m] || 0) + d.a));
  const payAt: Record<number, number> = {};
  pays.forEach((f) => (payAt[f.m] = (payAt[f.m] || 0) + f.a));
  const firstPay = pays.length ? pays[0].m : N + 1;
  const i = ret / 1200,
    iw = retWd / 1200;
  const rate = MF.ltcg.value / 100,
    free = MF.ltcgExempt.value;

  let bal = 0,
    basis = 0,
    paid = 0,
    payouts = 0,
    tax = 0,
    short = 0,
    yGain = 0,
    yInv = 0,
    yPay = 0,
    real = 0;
  const pre: Flow[] = [],
    post: Flow[] = [],
    rows: YRow[] = [];

  for (let m = 1; m <= N; m++) {
    const d = depAt[m - 1] || 0;
    if (d > 0) {
      bal += d;
      basis += d;
      paid += d;
      yInv += d;
      pre.push({ m: m - 1, a: -d });
      post.push({ m: m - 1, a: -d });
    }
    bal *= 1 + (m > firstPay ? iw : i);
    const want = payAt[m] || 0;
    if (want > 0) {
      const take = Math.min(want, bal);
      if (take > 0) {
        // Each withdrawal is part cost, part gain, in the folio's proportion.
        const gain = Math.max(0, take * (1 - basis / bal));
        basis = Math.max(0, basis - (take - gain));
        yGain += gain;
        bal -= take;
        payouts += take;
        yPay += take;
        pre.push({ m, a: take });
        post.push({ m, a: take });
        real += deflate(take, m, infl);
      }
      if (take < want - 0.5) short += want - take;
    }
    if (m % 12 === 0 || m === N) {
      // In the last year the whole remaining gain is booked on exit.
      const gain = yGain + (m === N ? Math.max(0, bal - basis) : 0);
      const yTax = rate * Math.max(0, gain - free);
      if (yTax > 0 && m < N) {
        post.push({ m, a: -yTax });
        real -= deflate(yTax, m, infl);
      }
      tax += yTax;
      rows.push({ m, inv: yInv, bal, pay: yPay, tax: yTax });
      yGain = 0;
      yInv = 0;
      yPay = 0;
    }
  }
  const lastTax = rows.length ? rows[rows.length - 1].tax : 0;
  pre.push({ m: N, a: bal });
  post.push({ m: N, a: bal - lastTax });
  real += deflate(bal - lastTax, N, infl);
  const received = payouts + bal;
  return {
    months: N,
    paid,
    final: bal,
    payouts,
    received,
    tax,
    net: received - tax,
    irrPre: xirr(pre),
    irrPost: xirr(post),
    real,
    rows,
    short,
  };
}

/* ================= the two views ================= */

export type Pair = {
  prod: Prod;
  months: number;
  deps: Flow[];
  pays: Flow[];
  a: Side;
  /** fund at the bad / normal / good market return */
  lo: Side;
  b: Side;
  hi: Side;
  /** returns used for the three fund paths */
  rates: [number, number, number];
};

/** Does the fund side pay an income (and so use the withdrawal-phase rate)? */
export const paysIncome = (p: Prod) => p === "scss" || p === "mis";

/** Fund returns for the bad / normal / good paths. Income schemes shift the withdrawal rate by the same gaps. */
export function pathRates(S: FixedState, p: Prod): [number, number, number] {
  const base = paysIncome(p) ? S.retWd : S.ret;
  return [Math.max(0, base - (S.ret - S.retLo)), base, base + (S.retHi - S.ret)];
}

export function pair(S: FixedState): Pair {
  const prod = prodOf(S);
  const N = horizonMonths(S);
  const deps = deposits(S);
  const principal = deps.reduce((t, d) => t + d.a, 0);
  const pays = payoutSchedule(prod, principal, rateOf(S, prod), N);
  const a = fixedSide(prod, rateOf(S, prod), deps, N, S.slab, S.infl);
  const rates = pathRates(S, prod);
  // Income schemes: the fund runs at its growth rate until the first payout,
  // then at the withdrawal-phase rate (same as policy.ts).
  const run = (r: number) => (paysIncome(prod) ? mfSide(deps, N, S.ret - (rates[1] - r), S.infl, pays, r) : mfSide(deps, N, r, S.infl, pays));
  return { prod, months: N, deps, pays, a, lo: run(rates[0]), b: run(rates[1]), hi: run(rates[2]), rates };
}

/** PPF fits only a whole PPF term and the yearly limit. */
export function ppfFits(S: FixedState) {
  const y = Math.round(S.years);
  return S.how === "monthly" && S.monthly * 12 <= PPF_MAX && y >= PPF_YEARS && (y - PPF_YEARS) % 5 === 0;
}

/** Products shown together in the multi-compare, by how the money goes in. */
export function multiProds(S: FixedState): Prod[] {
  if (S.how === "lump") return ["fd", "nsc", "gold", "sav"];
  return ["rd", "poRd", ...(ppfFits(S) ? (["ppf"] as Prod[]) : []), "gold", "sav"];
}

export type Multi = { months: number; deps: Flow[]; mf: Side; items: { p: Prod; side: Side }[] };

export function multi(S: FixedState): Multi {
  const N = horizonMonths({ ...S, kind: "multi" });
  const deps = deposits({ ...S, kind: "multi" });
  return {
    months: N,
    deps,
    mf: mfSide(deps, N, S.ret, S.infl),
    items: multiProds(S).map((p) => ({ p, side: fixedSide(p, rateOf(S, p), deps, N, S.slab, S.infl) })),
  };
}
