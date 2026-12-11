// Mutual Fund Planner reference tests (brief D-14). The figures come from the
// client's own sample report, InvestKaro-sipswp-20261210.pdf, produced by
// their original mutual-fund-planner.html. If any of these move, the planner
// no longer matches InvestKaro's tool.
import { describe, expect, it } from "vitest";
import * as P from "../planner";

/* Inputs printed on the sample PDF: SIP + SWP, Flexi Cap, ₹5,000 a month for
   15 years, wait 3 years, ₹25,000 a month for 15 years, 9% while drawing,
   12.5% while investing, 6% inflation, 0% pension step-up, 0% slab. */
const SAMPLE: P.PlanState = {
  ...P.PLAN_DEFAULTS,
  mode: "sipswp",
  cat: "flexi",
  sip: 5000,
  years: 15,
  swpDelay: 3,
  swp: 25000,
  swpYears: 15,
  swpStep: 0,
  retWd: 9,
  ret: 12.5,
  infl: 6,
  slab: 0,
};
const lakh = (v: number) => Math.round(v / 1000) / 100; // ₹ → lakh, 2 decimals, as printed

describe("planner: client sample PDF (SIP + SWP)", () => {
  const sim = P.simulate(SAMPLE);
  const end = sim.rows[sim.rows.length - 1];

  it("runs 33 years: 15 investing + 3 waiting + 15 drawing", () => {
    expect(P.accYears(SAMPLE)).toBe(18);
    expect(sim.rows.length - 1).toBe(33);
  });
  it("invests ₹9.00 lakh and withdraws ₹45.00 lakh", () => {
    // 5,000 × 12 × 15 = 9,00,000; 25,000 × 12 × 15 = 45,00,000
    expect(sim.invested).toBe(900000);
    expect(sim.withdrawn).toBe(4500000);
  });
  it("XIRR 11.6%", () => {
    expect(sim.irr!.toFixed(1)).toBe("11.6");
  });
  it("corpus ₹38.44 lakh when withdrawals start (table row 18: ₹38,44,006)", () => {
    expect(Math.round(P.corpusAtStart(SAMPLE, sim))).toBe(3844006);
  });
  it("₹52.22 lakh left at year 33 (table row 33: ₹52,22,366)", () => {
    expect(Math.round(sim.final)).toBe(5222366);
    expect(sim.ranOutMonth).toBeNull();
  });
  it("year-by-year table rows match the PDF", () => {
    // PDF table: year 1 value ₹64,222, year 15 ₹26,47,074, year 19 ₹38,89,565
    expect(Math.round(sim.rows[1].bal)).toBe(64222);
    expect(Math.round(sim.rows[15].bal)).toBe(2647074);
    expect(Math.round(sim.rows[19].bal)).toBe(3889565);
    expect(Math.round(sim.rows[19].wd)).toBe(300000);
  });
  it("tax ₹8.53 lakh and ₹88.70 lakh in hand after tax", () => {
    // tax = LTCG paid on withdrawals + LTCG on the gain still held at the end
    const tx = P.taxAt(end);
    expect(lakh(tx.total)).toBe(8.53);
    // in hand = withdrawn 45,00,000 + left 52,22,366 − tax 8,52,796 = 88,69,570
    expect(lakh(end.bal + end.wd - tx.total)).toBe(88.7);
  });
  it("safe withdrawal ₹14,500 / ₹28,500 / ₹38,500 a month", () => {
    const adv = P.swpAdvice(SAMPLE, sim)!;
    expect([adv.ideal, adv.flat, adv.max]).toEqual([14500, 28500, 38500]);
    expect(adv.idealRate.toFixed(1)).toBe("4.5");
  });
  it("same money in an FD ₹18.54 lakh, traditional policy ₹15.59 lakh", () => {
    expect(lakh(P.fdCompare(SAMPLE))).toBe(18.54);
    expect(lakh(P.licCompare(SAMPLE))).toBe(15.59);
  });
  it("Flexi Cap risk is marked estimated; past 10 years the loss chance is 0%", () => {
    expect(P.catOf(SAMPLE).est).toBe(true);
    expect(P.riskFor(SAMPLE, 18)).toEqual({ tenure: 10, pct: 0 });
  });
});

/* Other modes, locked to today's output (cross-checked against the original
   HTML tool by the audit script, 24 input sets, 0 differences). */
describe("planner: other modes stay as they are", () => {
  const run = (o: Partial<P.PlanState>) => P.simulate({ ...P.PLAN_DEFAULTS, ...o });
  it("defaults: ₹5,000 SIP, 15 years, 12%", () => {
    const s = run({});
    expect(s.invested).toBe(900000);
    expect(Math.round(s.final)).toBe(2522880);
    expect(s.irr!.toFixed(3)).toBe("12.683");
  });
  it("step-up 10%, ₹10,000, 20 years", () => {
    expect(Math.round(run({ mode: "step", stepup: 10, years: 20, sip: 10000 }).final)).toBe(19888715);
  });
  it("lumpsum ₹10 lakh, 10 years, 13%", () => {
    // monthly compounding at 13/12 %: 10,00,000 × (1 + 0.13/12)^120 = 36,43,733
    expect(Math.round(run({ mode: "lump", lump: 1000000, years: 10, ret: 13 }).final)).toBe(3643733);
  });
  it("lumpsum + SIP", () => {
    expect(Math.round(run({ mode: "both", lump: 500000, sip: 5000, years: 25, ret: 12.5 }).final)).toBe(21574040);
  });
  it("SIP + SWP that runs out in month 165", () => {
    const s = run({ mode: "sipswp", sip: 5000, years: 10, swpDelay: 3, swp: 200000, swpYears: 20, retWd: 8 });
    expect(s.ranOutMonth).toBe(165);
    expect(Math.round(s.taxOnWithdrawals)).toBe(122388);
  });
  it("lumpsum + SWP with pension step-up", () => {
    const S = { ...P.PLAN_DEFAULTS, mode: "lumpswp" as const, lump: 5000000, years: 5, swp: 30000, swpYears: 30, swpStep: 6, retWd: 10 };
    const s = P.simulate(S);
    expect(Math.round(s.final)).toBe(60379541);
    const a = P.swpAdvice(S, s)!;
    expect([a.ideal, a.flat, a.max]).toEqual([32000, 42500, 45000]);
  });
  it("40-year, 25% step-up schedule still returns an IRR", () => {
    const s = run({ mode: "step", stepup: 25, years: 40, sip: 200000, ret: 25 });
    expect(s.irr).not.toBeNull();
    expect(s.irr!.toFixed(3)).toBe("28.073");
  });
});

describe("planner: step-up vs flat SIP (brief 10.1)", () => {
  it("flat twin keeps the same start amount and years, without the step-up", () => {
    const S = { ...P.PLAN_DEFAULTS, mode: "step" as const, stepup: 10, years: 20, sip: 10000 };
    const flat = P.simulate(P.flatTwin(S));
    // 10,000 × 12 × 20 = 24,00,000 invested flat
    expect(flat.invested).toBe(2400000);
    expect(Math.round(flat.final)).toBe(Math.round(P.simulate({ ...P.PLAN_DEFAULTS, mode: "sip", sip: 10000, years: 20, swpDelay: 0 }).final));
    expect(P.simulate(S).final).toBeGreaterThan(flat.final);
  });
});

describe("planner: today's money (brief D-04)", () => {
  it("deflates each rupee by the years until it is paid", () => {
    // ₹1,00,000 lumpsum at month 0 is already in today's money; after 1 year at
    // 12%/12 monthly and 6% inflation: 1,00,000 × 1.01^12 / 1.06 = 1,06,304
    const S = { ...P.PLAN_DEFAULTS, mode: "lump" as const, lump: 100000, years: 1, infl: 6 };
    const sim = P.simulate(S);
    const r = P.realRows(S, sim);
    expect(r[1].inv).toBe(100000);
    expect(Math.round(r[1].bal)).toBe(106304);
  });
  it("with 0% inflation today's money equals nominal", () => {
    const S = { ...P.PLAN_DEFAULTS, infl: 0 };
    const sim = P.simulate(S);
    const r = P.realRows(S, sim);
    const last = r[r.length - 1];
    expect(last.bal).toBeCloseTo(sim.final, 6);
    expect(last.inv).toBeCloseTo(sim.invested, 6);
  });
});

describe("planner: assumptions (brief D-13)", () => {
  it("defaults read from assumptions.ts, values unchanged", () => {
    expect([P.PLAN_DEFAULTS.ret, P.PLAN_DEFAULTS.retWd, P.PLAN_DEFAULTS.infl]).toEqual([12, 9, 6]);
    expect(P.LTCG_RATE).toBe(0.125);
    expect(P.LTCG_FREE).toBe(125000);
    expect(P.WARN_ABOVE).toBe(15);
  });
  it("risk table supports a 15-year column but has no 15-year data yet", () => {
    expect(P.RISK_YEARS).toContain(15);
    for (const c of P.CATS) expect(c.risk[15]).toBeUndefined();
  });
});
