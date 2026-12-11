"use client";

import { useState } from "react";
import type { Locale } from "@/i18n";
import { shortR } from "@/lib/fmt";
import { useWidth } from "./kit";

/* Brief BR-04 chart colours: mutual fund deep green, traditional product
   navy/grey, invested amount blue, inflation-adjusted amber. */
export const C = {
  mf: "#0f7a52",
  mf2: "#3fa274",
  wait: "#4bd34f",
  inv: "#4f98e5",
  pol: "#14213d",
  fd: "#9aa7ba",
  amber: "#f4a81d",
  risk: "#b42318",
  grid: "#e3eaf1",
  mute: "#5c6a82",
  empty: "#dfe6ee",
  low: "#b7791f",
};
const NUM = "var(--font-archivo), sans-serif";

type BarRow = { y: number; bal: number; inv: number };

/** Year bars: invested (blue) under the total; tap a bar to jump the scrubber there. */
export function GrowthBars({
  rows,
  accY,
  invY,
  view,
  onPick,
  ghost,
}: {
  rows: BarRow[];
  accY: number;
  invY: number;
  view: number;
  onPick: (y: number) => void;
  /** Optional comparison value per row (same index as `rows`), drawn as a dashed line: the flat SIP beside a step-up SIP. */
  ghost?: number[];
}) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const H = W < 500 ? 220 : 270;
  const pad = { l: 4, r: 4, t: 12, b: 26 };
  const n = rows.length - 1;
  if (n < 1) return <div ref={ref} />;
  let max = 0;
  for (let k = 1; k < rows.length; k++) max = Math.max(max, rows[k].bal, rows[k].inv, ghost?.[k] ?? 0);
  if (max <= 0) max = 1;
  const bw = (W - pad.l - pad.r) / n;
  const gap = Math.min(5, bw * 0.22);
  const plotH = H - pad.t - pad.b;
  const every = n > 24 ? 5 : n > 12 ? 2 : 1;
  const labelEvery = W < 500 && every < 5 ? every * 2 : every;
  return (
    <div ref={ref}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" className="block overflow-visible">
        {rows.slice(1).map((r, k) => {
          const x = pad.l + k * bw + gap / 2,
            w = bw - gap;
          const isWd = r.y > accY;
          const isWait = !isWd && r.y > invY;
          const hTot = (r.bal / max) * plotH;
          const hInv = Math.min(hTot, (r.inv / max) * plotH);
          const on = r.y === view;
          const show = k === 0 || k === n - 1 || r.y % labelEvery === 0;
          return (
            <g key={r.y} onClick={() => onPick(r.y)} className="cursor-pointer" opacity={on ? 1 : 0.82}>
              <rect x={x} y={pad.t} width={w} height={plotH} fill="transparent" />
              <rect x={x} y={pad.t + plotH - hTot} width={w} height={Math.max(0, hTot)} rx={Math.min(3, w / 3)} fill={isWd ? C.amber : isWait ? C.wait : C.mf} />
              {!isWd && <rect x={x} y={pad.t + plotH - hInv} width={w} height={Math.max(0, hInv)} fill={C.inv} />}
              {on && <rect x={x - 1.5} y={pad.t + plotH - hTot - 1.5} width={w + 3} height={hTot + 3} rx={3} fill="none" stroke={C.pol} strokeWidth={2} />}
              {show && (
                <text x={x + w / 2} y={H - 8} fontSize={11.5} fontWeight={600} textAnchor="middle" fill={on ? C.pol : C.mute} fontFamily={NUM}>
                  {r.y}
                </text>
              )}
            </g>
          );
        })}
        {ghost && ghost.length > 1 && (
          <path
            d={rows
              .slice(1)
              .map((r, k) => `${k ? "L" : "M"}${(pad.l + k * bw + bw / 2).toFixed(1)} ${(pad.t + plotH - ((ghost[k + 1] ?? 0) / max) * plotH).toFixed(1)}`)
              .join(" ")}
            fill="none"
            stroke={C.pol}
            strokeWidth={2}
            strokeDasharray="5 4"
            strokeLinejoin="round"
            pointerEvents="none"
          />
        )}
        <line x1={pad.l} y1={pad.t + plotH} x2={W - pad.r} y2={pad.t + plotH} stroke={C.pol} strokeWidth={1.5} />
      </svg>
    </div>
  );
}

export function Donut({ inv, gain }: { inv: number; gain: number }) {
  let tot = inv + gain;
  if (tot <= 0) tot = 1;
  const frac = gain / tot,
    R = 21,
    Cc = 2 * Math.PI * R;
  return (
    <svg viewBox="0 0 100 100" role="img" className="mx-auto block w-full max-w-[200px]">
      <circle cx={50} cy={50} r={R} fill="none" stroke={C.inv} strokeWidth={42} />
      <circle cx={50} cy={50} r={R} fill="none" stroke={C.mf} strokeWidth={42} strokeDasharray={`${(frac * Cc).toFixed(2)} ${Cc.toFixed(2)}`} transform="rotate(-90 50 50)" />
      <circle cx={50} cy={50} r={42} fill="none" stroke="#fff" strokeWidth={2} />
    </svg>
  );
}

/** Corpus through the withdrawal years. */
export function CorpusLine({ rows, accY }: { rows: BarRow[]; accY: number }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const H = W < 500 ? 180 : 210;
  const pad = { l: 8, r: 8, t: 14, b: 26 };
  const pts = rows.filter((r) => r.y >= accY);
  if (pts.length < 2) return <div ref={ref} />;
  let max = 0;
  pts.forEach((r) => (max = Math.max(max, r.bal)));
  if (max <= 0) max = 1;
  const plotH = H - pad.t - pad.b,
    plotW = W - pad.l - pad.r;
  const stepX = plotW / (pts.length - 1);
  let d = "";
  pts.forEach((r, i) => {
    d += `${i ? " L" : "M"}${(pad.l + i * stepX).toFixed(1)} ${(pad.t + plotH - (r.bal / max) * plotH).toFixed(1)}`;
  });
  const area = `${d} L${(pad.l + plotW).toFixed(1)} ${pad.t + plotH} L${pad.l} ${pad.t + plotH} Z`;
  return (
    <div ref={ref}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" className="block overflow-visible">
        <path d={area} fill={C.amber} opacity={0.28} />
        <path d={d} fill="none" stroke={C.pol} strokeWidth={2.5} strokeLinejoin="round" />
        {pts.map((r, i) =>
          i === 0 || i === pts.length - 1 || pts.length <= 14 || i % 3 === 0 ? (
            <text key={r.y} x={pad.l + i * stepX} y={H - 8} fontSize={11.5} fontWeight={600} textAnchor="middle" fill={C.mute} fontFamily={NUM}>
              {r.y}
            </text>
          ) : null,
        )}
        <line x1={pad.l} y1={pad.t + plotH} x2={W - pad.r} y2={pad.t + plotH} stroke={C.pol} strokeWidth={1.5} />
      </svg>
    </div>
  );
}

/** Three vertical bars: MF, FD, traditional policy. */
export function CompareBars({ items, lang }: { items: { l: string; v: number; c: string; s?: string }[]; lang: Locale }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const H = 210,
    pad = { t: 26, b: 46 };
  let max = 0;
  items.forEach((it) => (max = Math.max(max, it.v)));
  if (max <= 0) max = 1;
  const plotH = H - pad.t - pad.b,
    bw = W / items.length;
  return (
    <div ref={ref}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" className="block overflow-visible">
        {items.map((it, i) => {
          const h = (it.v / max) * plotH,
            x = i * bw + bw * 0.16,
            w = bw * 0.68,
            y = pad.t + plotH - h;
          return (
            <g key={it.l}>
              <rect x={x} y={y} width={w} height={h} rx={8} fill={it.c} />
              <text x={x + w / 2} y={y - 8} fontSize={W < 500 ? 13 : 15} fontWeight={700} textAnchor="middle" fill={C.pol} fontFamily={NUM}>
                {shortR(it.v, lang)}
              </text>
              <text x={x + w / 2} y={H - 24} fontSize={13} fontWeight={700} textAnchor="middle" fill={C.pol}>
                {it.l}
              </text>
              {it.s && (
                <text x={x + w / 2} y={H - 8} fontSize={11.5} textAnchor="middle" fill={C.mute} fontFamily={NUM}>
                  {it.s}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** 100 squares; red ones ended the holding period in a loss. */
export function DotGrid({ pct }: { pct: number }) {
  const n = Math.round(pct);
  return (
    <div className="mx-auto grid w-[112px] grid-cols-10 gap-[2px]">
      {Array.from({ length: 100 }, (_, k) => (
        <i key={k} className="block aspect-square rounded-[1.5px]" style={{ background: k < n ? C.risk : C.empty }} />
      ))}
    </div>
  );
}

/** Horizontal bars with the value at the end. */
export function HBars({ items, lang, fmt }: { items: { l: string; v: number; c: string }[]; lang: Locale; fmt?: (v: number) => string }) {
  const [ref, W] = useWidth<HTMLDivElement>(640);
  const rowH = 48,
    H = items.length * rowH + 4;
  let max = 0;
  items.forEach((it) => (max = Math.max(max, Math.abs(it.v))));
  if (max <= 0) max = 1;
  const room = W < 500 ? 120 : 150;
  return (
    <div ref={ref}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" className="block overflow-visible">
        {items.map((it, k) => {
          const y = k * rowH + 2;
          const w = Math.max(3, (Math.abs(it.v) / max) * (W - room));
          return (
            <g key={it.l}>
              <text x={0} y={y + 13} fontSize={13.5} fontWeight={600} fill={C.pol}>
                {it.l}
              </text>
              <rect x={0} y={y + 20} width={w} height={18} rx={5} fill={it.c} />
              <text x={w + 8} y={y + 34} fontSize={14} fontWeight={700} fill={C.pol} fontFamily={NUM}>
                {fmt ? fmt(it.v) : shortR(it.v, lang)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Annual return bars with a dashed inflation line. */
export function IrrBars({ rows, infl, inflLabel }: { rows: { l: string; v: number; c: string }[]; infl: number; inflLabel: string }) {
  const [ref, W] = useWidth<HTMLDivElement>(640);
  const rowH = 44,
    H = rows.length * rowH + 22;
  let max = 0;
  rows.forEach((r) => (max = Math.max(max, r.v)));
  max = Math.max(max, infl) * 1.15;
  const barW = W - 90;
  const ix = (infl / max) * barW;
  return (
    <div ref={ref}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" className="block overflow-visible">
        {rows.map((r, k) => {
          const y = k * rowH + 2;
          const w = Math.max(3, (r.v / max) * barW);
          return (
            <g key={r.l}>
              <text x={0} y={y + 13} fontSize={13} fontWeight={600} fill={C.pol}>
                {r.l}
              </text>
              <rect x={0} y={y + 19} width={w} height={16} rx={5} fill={r.c} />
              <text x={w + 8} y={y + 32} fontSize={14} fontWeight={700} fill={C.pol} fontFamily={NUM}>
                {r.v.toFixed(2)}%
              </text>
            </g>
          );
        })}
        <line x1={ix} y1={2} x2={ix} y2={H - 16} stroke={C.risk} strokeWidth={2} strokeDasharray="4 3" />
        <text x={ix + 4} y={H - 3} fontSize={12} fontWeight={700} fill={C.risk}>
          {inflLabel} {infl}%
        </text>
      </svg>
    </div>
  );
}

/** A few lines over years 0..T on one axis (used for the bad / normal / good market view). */
export function Lines({ T, series, lang }: { T: number; series: { l: string; c: string; v: number[]; dash?: boolean }[]; lang: Locale }) {
  const [ref, W] = useWidth<HTMLDivElement>(640);
  const H = W < 500 ? 200 : 230,
    pl = W < 500 ? 46 : 70,
    pr = 10,
    pt = 12,
    pb = 26;
  const cw = W - pl - pr,
    ch = H - pt - pb;
  let max = 0;
  series.forEach((s) => s.v.forEach((v) => (max = Math.max(max, v))));
  if (max <= 0) max = 1;
  const X = (y: number) => pl + (y / Math.max(1, T)) * cw;
  const Y = (v: number) => pt + ch - (Math.max(0, v) / max) * ch;
  const stepY = T > 24 ? 5 : T > 12 ? 3 : 2;
  const axis = (v: number) => shortR(v, lang).replace("₹", "").replace(" lakh", "L").replace(" crore", "Cr").replace(" लाख", "L").replace(" करोड़", "Cr");
  return (
    <div ref={ref}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={series.map((s) => s.l).join(", ")} className="block overflow-visible">
        {[0, 1, 2, 3, 4].map((i) => {
          const gv = (max * i) / 4,
            gy = Y(gv);
          return (
            <g key={i}>
              <line x1={pl} y1={gy} x2={W - pr} y2={gy} stroke={C.grid} />
              <text x={pl - 6} y={gy + 4} textAnchor="end" fontSize={11} fill={C.mute} fontFamily={NUM}>
                {axis(gv)}
              </text>
            </g>
          );
        })}
        {Array.from({ length: Math.floor(T / stepY) + 1 }, (_, i) => i * stepY).map((k) => (
          <text key={k} x={X(k)} y={H - 8} textAnchor="middle" fontSize={11} fill={C.mute} fontFamily={NUM}>
            {k}
          </text>
        ))}
        {series.map((s) => (
          <path
            key={s.l}
            d={s.v.map((v, j) => `${j ? "L" : "M"}${X(j).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ")}
            fill="none"
            stroke={s.c}
            strokeWidth={s.dash ? 2 : 2.5}
            strokeDasharray={s.dash ? "5 4" : undefined}
            strokeLinejoin="round"
          />
        ))}
      </svg>
    </div>
  );
}

/** Fund value vs cumulative policy cash vs premiums paid, by year. */
export function MoneyLines({
  T,
  fund,
  policy,
  prem,
  lang,
}: {
  T: number;
  fund: number[];
  policy: number[];
  prem: number[];
  lang: Locale;
}) {
  const [ref, W] = useWidth<HTMLDivElement>(640);
  const [hover, setHover] = useState<number | null>(null);
  const H = W < 500 ? 230 : 270,
    pl = W < 500 ? 46 : 70,
    pr = 10,
    pt = 12,
    pb = 26;
  const cw = W - pl - pr,
    ch = H - pt - pb;
  let max = 0;
  [fund, policy, prem].forEach((a) => a.forEach((v) => (max = Math.max(max, v))));
  if (max <= 0) max = 1;
  const X = (y: number) => pl + (y / T) * cw;
  const Y = (v: number) => pt + ch - (v / max) * ch;
  const path = (arr: number[]) => arr.map((v, j) => `${j ? "L" : "M"}${X(j).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ");
  const stepY = T > 24 ? 5 : T > 12 ? 3 : 2;
  const axis = (v: number) => shortR(v, lang).replace("₹", "").replace(" lakh", "L").replace(" crore", "Cr");
  return (
    <div ref={ref} className="relative">
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        className="block overflow-visible"
        onPointerMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * W;
          setHover(Math.max(0, Math.min(T, Math.round(((x - pl) / cw) * T))));
        }}
        onPointerLeave={() => setHover(null)}
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const gv = (max * i) / 4,
            gy = Y(gv);
          return (
            <g key={i}>
              <line x1={pl} y1={gy} x2={W - pr} y2={gy} stroke={C.grid} />
              <text x={pl - 6} y={gy + 4} textAnchor="end" fontSize={11} fill={C.mute} fontFamily={NUM}>
                {axis(gv)}
              </text>
            </g>
          );
        })}
        {Array.from({ length: Math.floor(T / stepY) + 1 }, (_, i) => i * stepY).map((k) => (
          <text key={k} x={X(k)} y={H - 8} textAnchor="middle" fontSize={11} fill={C.mute} fontFamily={NUM}>
            {k}
          </text>
        ))}
        <path d={path(prem)} fill="none" stroke={C.inv} strokeWidth={2} strokeDasharray="5 4" />
        <path d={path(policy)} fill="none" stroke={C.pol} strokeWidth={3} strokeLinejoin="round" />
        <path d={path(fund)} fill="none" stroke={C.mf} strokeWidth={3} strokeLinejoin="round" />
        {hover !== null && (
          <g className="no-print">
            <line x1={X(hover)} y1={pt} x2={X(hover)} y2={pt + ch} stroke={C.pol} strokeOpacity={0.25} />
            <circle cx={X(hover)} cy={Y(fund[hover])} r={4.5} fill={C.mf} stroke="#fff" strokeWidth={2} />
            <circle cx={X(hover)} cy={Y(policy[hover])} r={4.5} fill={C.pol} stroke="#fff" strokeWidth={2} />
          </g>
        )}
      </svg>
      {hover !== null && (
        <div
          className="no-print pointer-events-none absolute top-2 rounded-[12px] border border-line bg-white px-3 py-2 text-[12px] shadow-[0_14px_30px_-18px_rgb(20_33_61/0.5)] tabular"
          style={{ left: Math.min(Math.max(X(hover) + 10, 0), W - 170) }}
        >
          <div className="font-semibold text-navy">{lang === "hi" ? "साल" : "Year"} {hover}</div>
          <div className="text-forest">B: {shortR(fund[hover], lang)}</div>
          <div className="text-navy">A: {shortR(policy[hover], lang)}</div>
        </div>
      )}
    </div>
  );
}
