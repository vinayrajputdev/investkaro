import { describe, expect, it } from "vitest";
import { GOAL_DEFAULTS, futureCost, plannerHref, plannerState, sipFactor, solveGoal, type GoalState, type PlannerCheck } from "../goal";
import * as P from "../planner";

/*
  Reference case worked by hand:
  Today's cost ₹10,00,000, 10 years, inflation 6%, return 12% (monthly 1%, 120 months).
  Future cost  = 10,00,000 × 1.06^10 = 10,00,000 × 1.790847697 = ₹17,90,847.70
  1.01^120     = 3.300386895
  Flat factor  = (1.01^120 − 1) / 0.01 × 1.01 = 230.0386895 × 1.01 = 232.3390764
  SIP flat     = 17,90,847.70 / 232.3390764 = ₹7,707.91 a month
  Lump sum     = 17,90,847.70 / 3.300386895 = ₹5,42,617.50 today
  With ₹2,00,000 saved: grows to 2,00,000 × 3.300386895 = ₹6,60,077.38,
  gap = 17,90,847.70 − 6,60,077.38 = ₹11,30,770.32,
  SIP = 11,30,770.32 / 232.3390764 = ₹4,866.90, lump = 11,30,770.32 / 3.300386895 = ₹3,42,617.50.
  Step-up 10%: each year's 12 instalments of ₹1 are worth b = (1.01^12 − 1)/0.01 × 1.01 = 12.80932804
  at that year's end, then grow 1.01^12 = 1.12682503 a year:
  factor = b × Σ(y=0..9) 1.1^y × 1.12682503^(9−y) = 337.4326264, so SIP = 17,90,847.70 / 337.4326264 = ₹5,307.27.
*/
const REF: GoalState = { ...GOAL_DEFAULTS, cost: 1000000, years: 10, infl: 6, ret: 12, saved: 0, stepup: 10, cat: "large" };

describe("goal planner", () => {
  it("future cost = today's cost × (1 + inflation)^years", () => {
    expect(futureCost(1000000, 6, 10)).toBeCloseTo(1790847.70, 2);
  });

  it("flat SIP factor matches the closed form ((1+i)^n − 1)/i × (1+i)", () => {
    expect(sipFactor(12, 120)).toBeCloseTo(232.3390764, 6);
    expect(sipFactor(0, 120)).toBe(120);
  });

  it("solves the reference case", () => {
    const r = solveGoal(REF);
    expect(r.future).toBeCloseTo(1790847.70, 2);
    expect(r.sipFlat).toBeCloseTo(7707.91, 2);
    expect(r.lump).toBeCloseTo(542617.5, 2);
    expect(r.sipStep).toBeCloseTo(5307.27, 2);
    expect(r.sipStepLast).toBeCloseTo(5307.2749 * Math.pow(1.1, 9), 2);
    expect(r.rows).toHaveLength(11);
    expect(r.endValue).toBeCloseTo(r.future, 4);
    expect(r.investedFlat).toBeCloseTo(7707.905724 * 120, 2);
  });

  it("nets off existing savings grown at the return", () => {
    const r = solveGoal({ ...REF, saved: 200000 });
    expect(r.savedFuture).toBeCloseTo(660077.38, 2);
    expect(r.gap).toBeCloseTo(1130770.32, 2);
    expect(r.sipFlat).toBeCloseTo(4866.9, 2);
    expect(r.lump).toBeCloseTo(342617.5, 2);
    expect(r.endValue).toBeCloseTo(r.future, 4);
  });

  it("needs nothing when savings already cover the goal", () => {
    const r = solveGoal({ ...REF, saved: 1000000 });
    expect(r.gap).toBe(0);
    expect(r.sipFlat).toBe(0);
    expect(r.sipStep).toBe(0);
    expect(r.lump).toBe(0);
  });

  // gain = 17,90,847.70 − 9,24,948.69 = 8,65,899.01; tax = 12.5% × (8,65,899.01 − 1,25,000) = ₹92,612.38
  it("estimates LTCG on the gain above the exemption", () => {
    const r = solveGoal(REF);
    expect(r.gain).toBeCloseTo(865899.01, 1);
    expect(r.tax).toBeCloseTo(92612.38, 1);
  });

  /* Round trip: the answers, put into the Mutual Fund Planner engine, grow back to the goal. */
  describe("round trip through the Mutual Fund Planner", () => {
    const cases: GoalState[] = [
      REF,
      { ...REF, saved: 200000 },
      { ...GOAL_DEFAULTS },
      { ...GOAL_DEFAULTS, goal: "retirement", cost: 20000000, years: 25, ret: 13, cat: "mid", saved: 500000, stepup: 5 },
      { ...GOAL_DEFAULTS, goal: "custom", cost: 300000, years: 3, infl: 7.5, ret: 10 },
    ];
    for (const S of cases) {
      it(`${S.goal}: ₹${S.cost} in ${S.years} yrs, saved ₹${S.saved}`, () => {
        const r = solveGoal(S);
        const exact = (sip: number, mode: P.Mode, lump: number) =>
          P.simulate({ ...P.PLAN_DEFAULTS, mode, sip, lump, stepup: S.stepup, years: S.years, ret: S.ret, swpDelay: 0 }).final;
        // Unrounded answers give back the goal amount.
        expect(exact(r.sipFlat, S.saved > 0 ? "both" : "sip", S.saved)).toBeCloseTo(r.future, 4);
        expect(exact(0, "lump", S.saved + r.lump)).toBeCloseTo(r.future, 4);
        if (S.saved === 0) expect(exact(r.sipStep, "step", 0)).toBeCloseTo(r.future, 4);
        // The planner link rounds up to the rupee, so it shows the goal or a little more.
        const kinds: PlannerCheck[] = S.saved === 0 ? ["flat", "lump", "step"] : ["flat", "lump"];
        for (const kind of kinds) {
          const v = P.simulate(plannerState(S, r, kind)).final;
          expect(v).toBeGreaterThanOrEqual(r.future - 0.01);
          expect(v - r.future).toBeLessThan(r.future * 0.001);
        }
      });
    }
  });

  it("the planner link carries the inputs in ?d= the way kit.tsx reads them", () => {
    const S = { ...REF, saved: 200000 };
    const r = solveGoal(S);
    const href = plannerHref("en", S, r, "flat");
    expect(href.startsWith("/en/calculators/mutual-fund-planner/results?d=")).toBe(true);
    const d = href.split("?d=")[1];
    const json = new TextDecoder().decode(Uint8Array.from(atob(d.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
    const st = JSON.parse(json) as P.PlanState;
    expect(st).toMatchObject({ mode: "both", sip: 4867, lump: 200000, years: 10, ret: 12, cat: "large", swpDelay: 0 });
  });
});
