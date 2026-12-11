import { describe, expect, it } from "vitest";
import { xirr } from "../xirr";

describe("xirr", () => {
  it("finds 12% a year for money that grows 12% in a year", () => {
    expect(xirr([{ m: 0, a: -100 }, { m: 12, a: 112 }])).toBeCloseTo(12, 6);
  });
  it("does not overflow on a 40-year monthly schedule (brief E-09)", () => {
    const flows = Array.from({ length: 480 }, (_, m) => ({ m, a: -5000 }));
    flows.push({ m: 480, a: 5000 * 480 * 4 });
    const r = xirr(flows);
    expect(r).not.toBeNull();
    expect(r!).toBeGreaterThan(0);
    expect(r!).toBeLessThan(30);
  });
});
