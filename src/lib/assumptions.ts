// Every default, rate and threshold the calculators use, with its source and
// "as of" date (brief D-13, E-07, appendix B). Until the admin panel exists,
// this file is where InvestKaro changes them. Visitors can still override any
// rate in the calculator itself.

export type Sourced = { value: number; source: string; asOf: string; confirm?: boolean; href?: string };

/** Mutual fund assumptions (brief appendix B). */
export const MF = {
  /** Expected return while investing, % a year. Deliberately below long-term averages. */
  ret: { value: 12, source: "InvestKaro brief, appendix B", asOf: "2026-12-01" },
  /** Above this, the amber "higher assumed return" warning shows (D-03). */
  warnAbove: { value: 15, source: "InvestKaro brief, D-03", asOf: "2026-12-01" },
  /** Return while withdrawing (SWP), % a year. */
  retWd: { value: 9, source: "InvestKaro brief, appendix B", asOf: "2026-12-01" },
  /** Inflation, % a year. */
  infl: { value: 6, source: "InvestKaro brief, appendix B", asOf: "2026-12-01" },
  /** Long-term capital gains tax on equity funds, %. */
  ltcg: { value: 12.5, source: "Income-tax Act s.112A, as configured by InvestKaro", asOf: "2026-12-01" },
  /** Yearly LTCG exemption, ₹. */
  ltcgExempt: { value: 125000, source: "Income-tax Act s.112A", asOf: "2026-12-01" },
} satisfies Record<string, Sourced>;

/** Where the risk-by-holding-period table comes from (brief appendix B). */
export const RISK_SOURCE = {
  source: "NIFTY 50 TRI rolling-return study; NIFTY 50 annual returns 1990 to 2024 (InvestKaro planner)",
  asOf: "2026-12-01",
};

/**
 * Reference rates for the fixed-income comparisons (brief E-07), % a year.
 * Small savings: Government of India, Oct–Dec 2026 quarter, notified 30 Sep 2026
 * (unchanged from Jul–Sep). `confirm` marks figures InvestKaro should check
 * before launch: bank rates differ by bank and change often.
 */
export const RATES = {
  ppf: { value: 7.1, source: "Govt. of India small savings rates, Oct–Dec 2026", asOf: "2026-10-01" },
  nsc: { value: 7.7, source: "Govt. of India small savings rates, Oct–Dec 2026", asOf: "2026-10-01" },
  kvp: { value: 7.5, source: "Govt. of India small savings rates, Oct–Dec 2026", asOf: "2026-10-01" },
  scss: { value: 8.2, source: "Govt. of India small savings rates, Oct–Dec 2026", asOf: "2026-10-01" },
  mis: { value: 7.4, source: "Govt. of India small savings rates, Oct–Dec 2026", asOf: "2026-10-01" },
  poTd5: { value: 7.5, source: "Post Office 5-year time deposit", asOf: "2026-10-01" },
  poRd: { value: 6.7, source: "Post Office recurring deposit (confirmed for Jul–Sep 2026)", asOf: "2026-07-01", confirm: true },
  fd: { value: 6.5, source: "Typical large-bank 5-year FD, general public", asOf: "2026-12-01", confirm: true },
  rd: { value: 6.5, source: "Typical large-bank 5-year RD, general public", asOf: "2026-12-01", confirm: true },
  savings: { value: 2.5, source: "Typical large-bank savings account", asOf: "2026-12-01", confirm: true },
  // Gold return reference chosen by InvestKaro (client feedback 13 Dec).
  gold: { value: 8, source: "indiagraphs.com (gold returns); gold has no fixed rate", asOf: "2026-12-01", confirm: true, href: "https://www.indiagraphs.com/" },
} satisfies Record<string, Sourced>;

/** FD and RD interest compounds quarterly (brief appendix A; configurable). */
export const FD_COMPOUNDING_PER_YEAR = 4;

/** PPF term in years (brief 11.1). */
export const PPF_YEARS = 15;
/** KVP doubles the deposit in this many months at the current rate. */
export const KVP_MONTHS = 115;
/** SCSS and MIS pay interest out; NSC and MIS run 5 years, SCSS 5. */
export const PO_TERM_YEARS = { nsc: 5, scss: 5, mis: 5 } as const;
/** PDF download gate (brief F-06): "free", "lead" or "both". Default "both". */
export const PDF_GATE: "free" | "lead" | "both" = "both";
