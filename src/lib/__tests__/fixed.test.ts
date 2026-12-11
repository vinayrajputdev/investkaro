import { describe, expect, it } from "vitest";
import { FIXED_DEFAULTS, deposits, fixedSide, horizonMonths, kvpMonths, mfSide, multi, pair, payoutSchedule, ppfFits, type FixedState } from "../fixed";

const S = (p: Partial<FixedState>): FixedState => ({ ...FIXED_DEFAULTS, ...p });
const lump = (a: number) => [{ m: 0, a }];
const monthly = (a: number, n: number) => Array.from({ length: n }, (_, m) => ({ m, a }));

describe("bank FD (quarterly compounding)", () => {
  it("₹5 lakh for 10 years at 6.5%", () => {
    // 5,00,000 × (1 + 0.065/4)^(4×10) = 5,00,000 × 1.01625^40 = 9,52,779.38
    const a = fixedSide("fd", 6.5, lump(500000), 120, 0, 6);
    expect(a.final).toBeCloseTo(952779.38, 1);
    expect(a.tax).toBe(0);
  });
  it("taxes each year's interest at the slab, paid that year", () => {
    // ₹1 lakh, 2 years, 8%, slab 30%. 1.02^4 = 1.08243216, 1.02^8 = 1.17165938.
    // Year 1 interest 8,243.22 → tax 2,472.96. Year 2 interest 8,922.72 → tax 2,676.82.
    // Post-tax value = 1,17,165.94 − 5,149.78 = 1,12,016.16.
    const a = fixedSide("fd", 8, lump(100000), 24, 30, 6);
    expect(a.final).toBeCloseTo(117165.94, 1);
    expect(a.rows[0].tax).toBeCloseTo(2472.96, 1);
    expect(a.rows[1].tax).toBeCloseTo(2676.82, 1);
    expect(a.net).toBeCloseTo(112016.16, 1);
    // Pre-tax effective yield: 1.02^4 − 1 = 8.243%.
    expect(a.irrPre!).toBeCloseTo(8.243, 2);
    expect(a.irrPost!).toBeLessThan(6);
  });
});

describe("recurring deposit", () => {
  it("₹1,000 a month for 12 months at 8%", () => {
    // Σ_{i=1..12} 1000 × (1 + 0.08/4)^(i/3) = 12,529.33
    const a = fixedSide("rd", 8, monthly(1000, 12), 12, 0, 6);
    expect(a.final).toBeCloseTo(12529.33, 1);
  });
  it("Post Office RD: ₹100 a month for 5 years at 6.7%", () => {
    // Σ_{i=1..60} 100 × (1 + 0.067/4)^(i/3) = 7,136.58
    // (India Post's own table rounds differently and shows about ₹7,134.)
    const S1 = S({ kind: "rd", rdSrc: "po", monthly: 100, rPoRd: 6.7, slab: 0 });
    expect(horizonMonths(S1)).toBe(60);
    expect(pair(S1).a.final).toBeCloseTo(7136.58, 1);
  });
});

describe("PPF", () => {
  it("₹1.5 lakh a year for 15 years at 7.1%, tax-free", () => {
    // 1,50,000 × [(1.071^15 − 1) / 0.071] × 1.071 = 40,68,209.22
    const p = pair(S({ kind: "ppf", yearly: 150000, ppfYears: 15, rPpf: 7.1, slab: 30 }));
    expect(p.a.final).toBeCloseTo(4068209.22, 0);
    expect(p.a.tax).toBe(0);
    expect(p.a.paid).toBe(2250000);
  });
  it("caps the deposit at ₹1.5 lakh a year", () => {
    const d = deposits(S({ kind: "ppf", yearly: 300000 }));
    expect(d.every((x) => x.a === 150000)).toBe(true);
  });
  it("monthly PPF earns rate/12 on each month's balance, credited yearly", () => {
    // 12 deposits of 1,000: interest = 1000 × 0.12/12 × (12+11+…+1) = 10 × 78 = 780.
    const a = fixedSide("ppf", 12, monthly(1000, 12), 12, 0, 6);
    expect(a.final).toBeCloseTo(12780, 6);
  });
});

describe("post office schemes", () => {
  it("NSC: ₹1 lakh for 5 years at 7.7%, compounding yearly", () => {
    // 1,00,000 × 1.077^5 = 1,44,903.38
    const p = pair(S({ kind: "po", po: "nsc", poAmt: 100000, rNsc: 7.7, slab: 0 }));
    expect(p.months).toBe(60);
    expect(p.a.final).toBeCloseTo(144903.38, 1);
  });
  it("KVP doubles in 115 months at 7.5%", () => {
    // 12 × ln 2 / ln 1.075 = 115.01 → 115 months
    expect(kvpMonths(7.5)).toBe(115);
    expect(kvpMonths(7.4)).toBe(Math.round((12 * Math.log(2)) / Math.log(1.074)));
    const p = pair(S({ kind: "po", po: "kvp", poAmt: 100000, rKvp: 7.5, slab: 0 }));
    expect(p.months).toBe(115);
    expect(p.a.final).toBeCloseTo(200000, 4);
  });
  it("SCSS pays rate/4 every quarter and returns the deposit", () => {
    // ₹15 lakh at 8.2%: 15,00,000 × 0.082 / 4 = 30,750 a quarter, 20 payouts = 6,15,000.
    const pays = payoutSchedule("scss", 1500000, 8.2, 60);
    expect(pays.length).toBe(20);
    expect(pays[0].m).toBe(3);
    expect(pays[0].a).toBeCloseTo(30750, 6);
    const p = pair(S({ kind: "po", po: "scss", poAmt: 1500000, rScss: 8.2, slab: 30 }));
    expect(p.a.payouts).toBeCloseTo(615000, 6);
    expect(p.a.final).toBe(1500000);
    // Tax: 30% of 1,23,000 a year for 5 years = 1,84,500.
    expect(p.a.tax).toBeCloseTo(184500, 6);
    // The fund pays out exactly the same income.
    expect(p.b.payouts).toBeCloseTo(615000, 6);
    expect(p.b.short).toBe(0);
  });
  it("MIS pays rate/12 every month", () => {
    // ₹9 lakh at 7.4%: 9,00,000 × 0.074 / 12 = 5,550 a month.
    const pays = payoutSchedule("mis", 900000, 7.4, 60);
    expect(pays.length).toBe(60);
    expect(pays[0].a).toBeCloseTo(5550, 6);
  });
});

describe("fund side", () => {
  it("lumpsum grows at annual % / 12 a month, like the planner", () => {
    // 1,00,000 × (1 + 0.12/12)^12 = 1,12,682.50; gain 12,682.50 < ₹1.25 lakh → no tax.
    const b = mfSide(lump(100000), 12, 12, 6);
    expect(b.final).toBeCloseTo(112682.5, 1);
    expect(b.tax).toBe(0);
  });
  it("taxes the gain above ₹1.25 lakh at 12.5% on exit", () => {
    // 5,00,000 × 1.01^120 = 16,50,193.42; gain 11,50,193.42; taxable 10,25,193.42; tax 1,28,149.18.
    const b = mfSide(lump(500000), 120, 12, 6);
    expect(b.final).toBeCloseTo(1650193.42, 0);
    expect(b.tax).toBeCloseTo(128149.18, 0);
    expect(b.net).toBeCloseTo(1650193.42 - 128149.18, 0);
  });
  it("SIP: start-of-month investment", () => {
    // 1,000 × [(1.01^12 − 1)/0.01] × 1.01 = 12,809.33
    const b = mfSide(monthly(1000, 12), 12, 12, 6);
    expect(b.final).toBeCloseTo(12809.33, 1);
  });
  it("three paths are ordered bad < normal < good", () => {
    const p = pair(S({ kind: "fd" }));
    expect(p.lo.final).toBeLessThan(p.b.final);
    expect(p.b.final).toBeLessThan(p.hi.final);
    expect(p.rates).toEqual([8, 12, 14]);
  });
});

describe("multi-compare", () => {
  it("lumpsum: fund, FD, NSC, gold, savings", () => {
    const m = multi(S({ kind: "multi", how: "lump" }));
    expect(m.items.map((x) => x.p)).toEqual(["fd", "nsc", "gold", "sav"]);
  });
  it("monthly: PPF only when the period is a PPF term and within the limit", () => {
    expect(ppfFits(S({ how: "monthly", monthly: 10000, years: 15 }))).toBe(true);
    expect(ppfFits(S({ how: "monthly", monthly: 10000, years: 12 }))).toBe(false);
    expect(ppfFits(S({ how: "monthly", monthly: 20000, years: 15 }))).toBe(false);
    const m = multi(S({ kind: "multi", how: "monthly", monthly: 10000, years: 15 }));
    expect(m.items.map((x) => x.p)).toEqual(["rd", "poRd", "ppf", "gold", "sav"]);
  });
  it("gold: 12.5% on gains held over 24 months", () => {
    // 1,00,000 at 8% for 3 years: 1,25,971.20; gain 25,971.20 × 12.5% = 3,246.40.
    const a = fixedSide("gold", 8, lump(100000), 36, 30, 6);
    expect(a.final).toBeCloseTo(125971.2, 1);
    expect(a.tax).toBeCloseTo(3246.4, 1);
  });
});
