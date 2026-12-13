// Mutual fund vs traditional policy reference tests (brief E-09). The figures
// come from the client's sample report InvestKaro-Jeevan-Labh-vs-MF-20261210.pdf,
// produced by their original lic-vs-mutual-fund.html.
import { describe, expect, it } from "vitest";
import * as L from "../policy";
import { xirr } from "../xirr";

/* Inputs printed on the sample PDF: Jeevan Labh, ₹2,950 a month (₹35,400 a
   year), paying term 16 years, wait 9 years, ₹18,37,500 lumpsum in year 25,
   fund 12% / 14%, fund mirrors the policy payout, 6% inflation. */
const JL: L.PolicyState = {
  ...L.POLICY_DEFAULTS,
  plan: "Jeevan Labh",
  freq: "monthly",
  prem: 2950,
  ppt: 16,
  wait: 9,
  pay: "lump",
  lump: 1837500,
  ret: 12,
  retHi: 14,
  infl: 6,
};

describe("policy: client sample PDF (Jeevan Labh vs MF)", () => {
  const lic = L.licCalc(JL);
  const mf = L.mfCalc(JL, JL.ret, JL.swp, L.swpAmtFor(JL, JL.ret));
  const mfH = L.mfCalc(JL, JL.retHi, JL.swp, L.swpAmtFor(JL, JL.retHi));

  it("term 25 years; premium ₹5,66,400 paid, ₹18,37,500 received", () => {
    // 2,950 × 12 × 16 = 5,66,400
    expect(L.horizon(JL)).toBe(25);
    expect(L.annualPremium(JL)).toBe(35400);
    expect(lic.paid).toBe(566400);
    expect(lic.got).toBe(1837500);
  });
  it("policy IRR 6.86%", () => {
    expect(lic.irr!.toFixed(2)).toBe("6.86");
  });
  it("policy today's value ₹4,28,135 (6% inflation)", () => {
    // 18,37,500 / 1.06^25 = 4,28,135
    expect(Math.round(lic.real)).toBe(428135);
  });
  it("fund ₹44.66 lakh at 12% and ₹65.51 lakh at 14%", () => {
    expect(Math.round(mf.total)).toBe(4466188);
    expect(Math.round(mfH.total)).toBe(6551052);
  });
  it("fund IRR 12.00% and 14.22%", () => {
    expect(mf.irr!.toFixed(2)).toBe("12.00");
    expect(mfH.irr!.toFixed(2)).toBe("14.22");
  });
  it("tax ₹5,57,113 and ₹8,54,950", () => {
    expect(Math.round(mf.tax)).toBe(557113);
    expect(Math.round(mfH.tax)).toBe(854950);
  });
  it("today's value ₹10,40,616 and ₹15,26,386", () => {
    expect(Math.round(mf.real)).toBe(1040616);
    expect(Math.round(mfH.real)).toBe(1526386);
  });
  it("year-25 table row: same ₹18,37,500 paid out, ₹29,56,590 left", () => {
    const r = mf.rows[24];
    expect(r.y).toBe(25);
    expect(Math.round(r.pay)).toBe(1837500);
    expect(Math.round(r.bal)).toBe(2956590);
    // year 1: 35,400 in, value 37,788
    expect(Math.round(mf.rows[0].bal)).toBe(37788);
  });
  it("received per ₹1: 3.24x (A), 7.89x and 11.57x (B)", () => {
    expect((lic.got / lic.paid).toFixed(2)).toBe("3.24");
    expect((mf.total / lic.paid).toFixed(2)).toBe("7.89");
    expect((mfH.total / lic.paid).toFixed(2)).toBe("11.57");
  });
});

describe("policy: long monthly schedules (brief E-09)", () => {
  /* 40 years of ₹5,000 a month (480 instalments), then ₹1 crore in year 40.
     The original tool's wide-bracket solver overflowed on schedules like this. */
  const S: L.PolicyState = { ...L.POLICY_DEFAULTS, freq: "monthly", prem: 5000, ppt: 40, wait: 0, pay: "lump", lump: 10000000 };
  it("policy IRR is found", () => {
    const lic = L.licCalc(S);
    expect(lic.prem.length).toBe(480);
    expect(lic.irr).not.toBeNull();
    // Check: the IRR must zero the NPV of the same flows.
    const r = Math.pow(1 + lic.irr! / 100, 1 / 12) - 1;
    let npv = 0;
    lic.prem.forEach((p) => (npv -= p.a / Math.pow(1 + r, p.m)));
    lic.pay.forEach((p) => (npv += p.a / Math.pow(1 + r, p.m)));
    expect(Math.abs(npv)).toBeLessThan(1);
  });
  it("fund IRR is found with monthly SWP over 40 more years", () => {
    const S2: L.PolicyState = { ...S, swp: "custom", swpFreq: "monthly", swpWait: 0, swpN: 40, swpAuto: true };
    const a = L.swpAmtFor(S2, S2.ret);
    expect(a).toBeGreaterThan(0);
    const mf = L.mfCalc(S2, S2.ret, S2.swp, a);
    expect(mf.months).toBe(960);
    expect(mf.irr).not.toBeNull();
    expect(mf.irr!).toBeGreaterThan(5);
    expect(mf.irr!).toBeLessThan(15);
  });
  it("daily premium for 40 years with GST", () => {
    const lic = L.licCalc({ ...S, freq: "daily", prem: 200, gst: true, lump: 20000000 });
    expect(lic.irr).not.toBeNull();
  });
  it("xirr agrees with the flows it is given", () => {
    expect(xirr([{ m: 0, a: -100 }, { m: 12, a: 112 }])).toBeCloseTo(12, 6);
  });
});

describe("policy: bad / normal / good market (brief E-03)", () => {
  it("normal path equals the main fund result; bad < normal < good", () => {
    const amt = L.swpAmtFor(JL, JL.ret);
    const paths = L.scenarios(JL, amt);
    expect(paths.map((p) => p.ret)).toEqual([8, 12, 14]);
    expect(paths[1].total).toBe(L.mfCalc(JL, JL.ret, JL.swp, amt).total);
    expect(paths[0].total).toBeLessThan(paths[1].total);
    expect(paths[2].total).toBeGreaterThan(paths[1].total);
  });
});

describe("policy: assumptions (brief D-13)", () => {
  it("defaults read from assumptions.ts, values unchanged", () => {
    expect([L.POLICY_DEFAULTS.ret, L.POLICY_DEFAULTS.retWd, L.POLICY_DEFAULTS.infl]).toEqual([12, 9, 6]);
    expect(L.LTCG_RATE).toBe(0.125);
  });
});

describe("single (lump sum) premium", () => {
  const S: L.PolicyState = { ...L.POLICY_DEFAULTS, freq: "single", prem: 500000, ppt: 20, wait: 9, pay: "lump", lump: 1200000, lumpYr: 0 };
  it("is paid once, at the start, whatever the paying term says", () => {
    expect(L.premSchedule(S)).toEqual([{ m: 0, a: 500000 }]);
    expect(L.licCalc(S).paid).toBe(500000);
  });
  it("pays back after the wait, counted from year 1", () => {
    expect(L.lumpYear(S)).toBe(10);
    const lic = L.licCalc(S);
    // 5 lakh to 12 lakh in 10 years is about 9.15% a year.
    expect(lic.irr!).toBeCloseTo(9.15, 1);
  });
  it("puts the same one-time amount into the fund", () => {
    const mf = L.mfCalc(S, 12);
    expect(mf.invested).toBeCloseTo(500000, 0);
    expect(mf.rows[0].prem).toBeCloseTo(500000, 0);
  });
});
