// The calculators, in menu order. Each key has its copy in i18n/calc-pages.ts.
export const CALCS = ["planner", "goal", "inflation", "compare", "fixed"] as const;
export type CalcKey = (typeof CALCS)[number];

/** The calculator suggested at the end of a result: the next one in the list. */
export const nextCalc = (k: CalcKey): CalcKey => CALCS[(CALCS.indexOf(k) + 1) % CALCS.length];
