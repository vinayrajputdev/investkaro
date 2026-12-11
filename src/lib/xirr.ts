// Shared by both calculators. Scans for a sign change before bisecting, so long
// monthly schedules (300+ flows) never overflow the way a wide bracket does.

/** Annualised IRR from monthly-dated flows. */
export function xirr(flows: { m: number; a: number }[]) {
  if (flows.length < 2) return null;
  const npv = (r: number) => {
    let v = 0;
    for (const f of flows) v += f.a / Math.pow(1 + r, f.m);
    return Number.isFinite(v) ? v : NaN;
  };
  /* Scan a monthly-rate grid for a sign change, then bisect inside it.
     A wide opening bracket overflows once there are 200+ dated flows. */
  let lo: number | null = null,
    hi2: number | null = null,
    prev: number | null = null,
    prevR: number | null = null;
  for (let x = -0.08; x <= 0.100001; x += 0.0005) {
    const v = npv(x);
    if (!Number.isFinite(v)) {
      prev = null;
      continue;
    }
    if (prev !== null && prev * v <= 0) {
      lo = prevR;
      hi2 = x;
      break;
    }
    prev = v;
    prevR = x;
  }
  if (lo === null || hi2 === null) return null;
  let a: number = lo,
    b: number = hi2;
  for (let k = 0; k < 160; k++) {
    const mid = (a + b) / 2;
    if (npv(a) * npv(mid) <= 0) b = mid;
    else a = mid;
  }
  const mr = (a + b) / 2;
  return (Math.pow(1 + mr, 12) - 1) * 100;
}
