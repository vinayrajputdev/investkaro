import { describe, expect, it } from "vitest";
import { inflate, priceFactor } from "../inflation";

describe("inflation calculator", () => {
  // 1.06^10 = 1.790847697 (1.06^2 = 1.1236, ^4 = 1.26247696, ^8 = 1.59384807, × 1.1236 = 1.79084770)
  it("future cost of ₹1 lakh at 6% for 10 years is ₹1,79,084.77", () => {
    const r = inflate({ mode: "future", amount: 100000, years: 10, infl: 6 });
    expect(priceFactor(6, 10)).toBeCloseTo(1.790847697, 8);
    expect(r.answer).toBeCloseTo(179084.77, 2);
    expect(r.change).toBeCloseTo(79084.77, 2);
    expect(r.changePct).toBeCloseTo(79.0847697, 6);
    expect(r.rows).toHaveLength(11);
    expect(r.rows[0].value).toBe(100000);
    expect(r.rows[1].value).toBeCloseTo(106000, 6);
    expect(r.rows[2].value).toBeCloseTo(112360, 6);
  });

  // 100000 / 1.790847697 = 55,839.48
  it("today's value of ₹1 lakh received in 10 years at 6% is ₹55,839.48", () => {
    const r = inflate({ mode: "today", amount: 100000, years: 10, infl: 6 });
    expect(r.answer).toBeCloseTo(55839.48, 2);
    expect(r.change).toBeCloseTo(-44160.52, 2);
    expect(r.rows[1].value).toBeCloseTo(100000 / 1.06, 6);
  });

  // 1.07^5 = 1.40255173; 5,00,000 × 1.40255173 = 7,01,275.87; 5,00,000 / 1.40255173 = 3,56,493.09
  it("works at other rates: ₹5 lakh at 7% for 5 years", () => {
    expect(inflate({ mode: "future", amount: 500000, years: 5, infl: 7 }).answer).toBeCloseTo(701275.87, 2);
    expect(inflate({ mode: "today", amount: 500000, years: 5, infl: 7 }).answer).toBeCloseTo(356493.09, 2);
  });

  // ln 2 / ln 1.06 = 0.693147 / 0.058269 = 11.8957 years
  it("prices double in about 11.9 years at 6%", () => {
    expect(inflate({ mode: "future", amount: 1, years: 1, infl: 6 }).doubling).toBeCloseTo(11.8957, 4);
    expect(inflate({ mode: "future", amount: 1, years: 1, infl: 0 }).doubling).toBeNull();
  });

  it("zero inflation or zero years leaves the amount unchanged", () => {
    expect(inflate({ mode: "future", amount: 250000, years: 12, infl: 0 }).answer).toBe(250000);
    expect(inflate({ mode: "today", amount: 250000, years: 0, infl: 6 }).answer).toBe(250000);
  });
});
