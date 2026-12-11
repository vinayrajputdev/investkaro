// Reference check: the two client sample reports (10 Dec 2026) recomputed
// with our ported engines. Run: node scripts/verify-calcs.ts
import * as P from "../src/lib/planner.ts";
import * as L from "../src/lib/policy.ts";

let fails = 0;
const eq = (name: string, got: number, want: number, tol = 1) => {
  const pass = Math.abs(got - want) <= tol;
  if (!pass) fails++;
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}: ${got.toFixed(2)} (want ${want})`);
};

// Sample 1: InvestKaro-sipswp-20261210.pdf
const S = { ...P.PLAN_DEFAULTS, mode: "sipswp", cat: "flexi", sip: 5000, years: 15, swpDelay: 3, swp: 25000, swpYears: 15, retWd: 9, ret: 12.5, infl: 6, slab: 0 } as P.PlanState;
const sim = P.simulate(S);
const end = sim.rows[sim.rows.length - 1];
eq("planner final corpus", end.bal, 5222366);
eq("planner year 18 corpus", sim.rows[18].bal, 3844006);
eq("planner year 1 value", sim.rows[1].bal, 64222);
eq("planner XIRR", sim.irr!, 11.6, 0.05);
eq("planner FD compare", P.fdCompare(S), 1854000, 600);
eq("planner policy compare", P.licCompare(S), 1559000, 600);
const adv = P.swpAdvice(S, sim)!;
eq("advice ideal", adv.ideal, 14500, 0);
eq("advice flat", adv.flat, 28500, 0);
eq("advice max", adv.max, 38500, 0);
eq("tax estimate", P.taxAt(end).total, 853000, 600);
eq("real value", end.bal / Math.pow(1.06, end.y), 763000, 600);

// Sample 2: InvestKaro-Jeevan-Labh-vs-MF-20261210.pdf
const T = { ...L.POLICY_DEFAULTS, plan: "Jeevan Labh", freq: "monthly", prem: 2950, ppt: 16, wait: 9, pay: "lump", lump: 1837500 } as L.PolicyState;
const lic = L.licCalc(T);
const mf = L.mfCalc(T, T.ret, T.swp, L.swpAmtFor(T, T.ret));
const mfH = L.mfCalc(T, T.retHi, T.swp, L.swpAmtFor(T, T.retHi));
const pure = L.mfCalc(T, T.ret, "none", 0);
eq("policy paid", lic.paid, 566400);
eq("policy real", lic.real, 428135);
eq("policy IRR", lic.irr!, 6.86, 0.005);
eq("MF 12% total", mf.total, 4466188);
eq("MF 14% total", mfH.total, 6551052);
eq("MF 12% tax", mf.tax, 557113);
eq("MF 14% tax", mfH.tax, 854950);
eq("MF 12% real", mf.real, 1040616);
eq("MF 14% real", mfH.real, 1526386);
eq("MF 12% IRR", mf.irr!, 12.0, 0.005);
eq("MF 14% IRR", mfH.irr!, 14.22, 0.005);
eq("MF year 1 value", mf.rows[0].bal, 37788);
eq("MF year 25 value", mf.rows[24].bal, 2956590);
eq("untouched 12% net", pure.netLeft, 4466000, 600);
eq("annuity 10y", L.annuityPay(T, pure.netLeft, 10), 696000, 600);

// 40-year monthly schedule must still give an IRR (E-09).
const long = { ...T, ppt: 40, wait: 0, lump: 9000000 } as L.PolicyState;
const lr = L.mfCalc(long, 12, "match", 0);
console.log(`${lr.irr === null ? "FAIL" : "PASS"}  40-year monthly IRR solves: ${lr.irr?.toFixed(2)}`);
if (lr.irr === null) fails++;
console.log(fails ? `\n${fails} failed` : "\nall match");
process.exit(fails ? 1 : 0);
