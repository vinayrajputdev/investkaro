// Calculator maths, per the brief's appendix A. Effective monthly rate,
// investment at the start of each month.

export const monthlyRate = (annual: number) => Math.pow(1 + annual, 1 / 12) - 1;

export function sipValue(monthly: number, years: number, annual = 0.12) {
  const n = Math.round(years * 12);
  if (n <= 0 || monthly <= 0) return 0;
  const r = monthlyRate(annual);
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

/** Year-by-year series for charts: invested and estimated value at each year end. */
export function sipSeries(monthly: number, years: number, annual = 0.12) {
  return Array.from({ length: years + 1 }, (_, y) => ({
    year: y,
    invested: monthly * 12 * y,
    value: sipValue(monthly, y, annual),
  }));
}

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** ₹12,34,567 */
export const rupees = (v: number) => `₹${inr.format(Math.round(v))}`;

/** ₹25.4 lakh / ₹1.2 crore, with words from the active dictionary. */
export function rupeesShort(v: number, units: { lakh: string; crore: string }) {
  if (v >= 1e7) return `₹${trim(v / 1e7)} ${units.crore}`;
  if (v >= 1e5) return `₹${trim(v / 1e5)} ${units.lakh}`;
  return rupees(v);
}

const trim = (n: number) => (n >= 100 ? Math.round(n).toString() : n.toFixed(n >= 10 ? 1 : 2).replace(/\.?0+$/, ""));
