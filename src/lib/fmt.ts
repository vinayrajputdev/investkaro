// Number formats used by both detailed calculators, matching InvestKaro's
// reference tools: full Indian grouping, and 2-decimal lakh / crore.

/** ₹12,34,567 (Indian grouping, sign kept). */
export function inr(n: number) {
  n = Math.round(n || 0);
  const neg = n < 0;
  n = Math.abs(n);
  const s = String(n);
  let last3 = s.slice(-3);
  let rest = s.slice(0, -3);
  if (rest) last3 = "," + last3;
  rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return (neg ? "-" : "") + "₹" + rest + last3;
}

/** ₹38.44 lakh / ₹1.25 crore, below a lakh the full figure. */
export function shortR(n: number, lang: "en" | "hi") {
  n = n || 0;
  const neg = n < 0 ? "-" : "";
  const a = Math.abs(n);
  if (a >= 1e7) return `${neg}₹${(a / 1e7).toFixed(2)} ${lang === "hi" ? "करोड़" : "crore"}`;
  if (a >= 1e5) return `${neg}₹${(a / 1e5).toFixed(2)} ${lang === "hi" ? "लाख" : "lakh"}`;
  return inr(n);
}

export const pct = (x: number | null) => (x === null || Number.isNaN(x) ? "n/a" : `${x.toFixed(2)}%`);
