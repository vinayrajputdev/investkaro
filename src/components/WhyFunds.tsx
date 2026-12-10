"use client";

import { useRef, type ComponentType, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { CalendarCheck, ChartPieSlice, Check, Plant, ShoppingCart, type Icon } from "@phosphor-icons/react";
import type { Dict } from "@/i18n";
import { rupeesShort, sipValue } from "@/lib/money";
import { Chip, SectionHead } from "./ui";
import { useWide } from "./motion";

const ease = [0.16, 1, 0.3, 1] as const;

type Look = { Icon: Icon; accent: string; ink: string };
const looks: Look[] = [
  { Icon: ShoppingCart, accent: "#f4a81d", ink: "#14213d" },
  { Icon: Plant, accent: "#0f7a52", ink: "#ffffff" },
  { Icon: CalendarCheck, accent: "#4f98e5", ink: "#ffffff" },
  { Icon: ChartPieSlice, accent: "#4bd34f", ink: "#14213d" },
];

// Brief A-03. A zigzag timeline: each idea slides in from its own side as
// the page scrolls, and its node on the centre line lights up.
export default function WhyFunds({ t, units }: { t: Dict["why"]; units: Dict["units"] }) {
  const visuals = [Inflation, Compounding, Discipline, Diversification];
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const line = useTransform(fill, (v) => (reduce ? 1 : v));

  return (
    <section className="relative isolate overflow-hidden py-20 md:py-28">
      <div aria-hidden className="bg-dots absolute inset-0 -z-10" />
      <div aria-hidden className="absolute -left-32 top-1/4 -z-10 size-[420px] rounded-full bg-amber/15 blur-[110px]" />
      <div aria-hidden className="absolute -right-32 top-1/2 -z-10 size-[460px] rounded-full bg-sky/20 blur-[110px]" />
      <div aria-hidden className="absolute -left-32 bottom-0 -z-10 size-[420px] rounded-full bg-leaf/15 blur-[110px]" />
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <SectionHead tag={t.tag} title={t.title} />

        <ol ref={ref} className="relative mt-16 grid gap-14 md:gap-20">
          {/* centre line (left edge on phones) */}
          <span aria-hidden className="absolute bottom-0 left-7 top-0 w-[3px] -translate-x-1/2 rounded-full bg-navy/10 lg:left-1/2" />
          <motion.span
            aria-hidden
            className="absolute bottom-0 left-7 top-0 w-[3px] origin-top -translate-x-1/2 rounded-full bg-[linear-gradient(180deg,#f4a81d,#0f7a52,#4f98e5,#4bd34f)] lg:left-1/2"
            style={{ scaleY: line }}
          />
          {t.items.map((it, i) => (
            <Row key={it.key} i={i} name={it.name} line={it.line} look={looks[i]} reduce={!!reduce}>
              {(() => {
                const V = visuals[i] as ComponentType<VP>;
                return <V v={t.v} units={units} />;
              })()}
            </Row>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Row({
  i,
  name,
  line,
  look,
  reduce,
  children,
}: {
  i: number;
  name: string;
  line: string;
  look: Look;
  reduce: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 92%", "start 45%"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const left = i % 2 === 0; // copy on the left for 01 and 03
  // Sideways slides only on wide screens; on phones the copy would pass under the line and its icon.
  const wide = useWide();
  const from = reduce || !wide ? 0 : 1;
  const copyX = useTransform(p, [0, 1], [from * (left ? -90 : 90), 0]);
  const artX = useTransform(p, [0, 1], [from * (left ? 90 : -90), 0]);
  const rise = useTransform(p, [0, 1], [reduce || wide ? 0 : 36, 0]);
  const opacity = useTransform(p, [0, 0.7], [reduce ? 1 : 0, 1]);
  const nodeScale = useTransform(p, [0.3, 1], [reduce ? 1 : 0.4, 1]);
  const nodeGlow = useTransform(p, [0.5, 1], [0, 1]);

  const copy = (
    <motion.div style={{ x: copyX, y: rise, opacity }} className={left ? "lg:text-right" : ""}>
      <span
        className="font-display tabular block text-6xl font-semibold leading-none md:text-7xl"
        style={{ color: look.accent }}
      >
        {String(i + 1).padStart(2, "0")}
      </span>
      <h3 className="font-display mt-3 text-[1.75rem] font-semibold text-navy md:text-[2.1rem]">{name}</h3>
      <p className={`mt-3 max-w-[40ch] text-[17px] leading-relaxed text-navy/65 md:text-lg ${left ? "lg:ml-auto" : ""}`}>{line}</p>
    </motion.div>
  );

  const art = (
    <motion.div style={{ x: artX, y: rise, opacity }}>
      <div
        className="group relative h-[230px] overflow-hidden rounded-[28px] border border-white shadow-[0_30px_60px_-40px_rgb(20_33_61/0.45)] transition-transform duration-500 hover:-translate-y-1 md:h-[250px]"
        style={{ background: `color-mix(in srgb, ${look.accent} 14%, #ffffff)` }}
      >
        <div
          aria-hidden
          className="absolute -right-10 -top-10 size-40 rounded-full opacity-30 blur-2xl"
          style={{ background: look.accent }}
        />
        <div className="relative mx-auto h-full max-w-[440px]">{children}</div>
      </div>
    </motion.div>
  );

  return (
    <li ref={ref} className="relative grid items-center gap-6 pl-16 lg:grid-cols-[1fr_96px_1fr] lg:gap-0 lg:pl-0">
      {/* node on the line */}
      <motion.span
        style={{ scale: nodeScale }}
        className="absolute left-7 top-0 z-10 grid size-14 -translate-x-1/2 place-items-center rounded-full bg-white shadow-[0_10px_30px_-12px_rgb(20_33_61/0.5)] ring-4 ring-white lg:static lg:col-start-2 lg:row-start-1 lg:mx-auto lg:translate-x-0"
      >
        <look.Icon size={26} weight="duotone" style={{ color: look.accent }} />
        <motion.span
          className="absolute inset-0 grid place-items-center rounded-full"
          style={{ background: look.accent, color: look.ink, opacity: nodeGlow }}
        >
          <look.Icon size={26} weight="duotone" />
        </motion.span>
      </motion.span>
      <div className={`lg:row-start-1 ${left ? "lg:col-start-1 lg:pr-12" : "lg:col-start-3 lg:pl-12"}`}>{copy}</div>
      <div className={`lg:row-start-1 ${left ? "lg:col-start-3 lg:pl-12" : "lg:col-start-1 lg:pr-12"}`}>{art}</div>
    </li>
  );
}

type VP = { v: Dict["why"]["v"]; units: Dict["units"] };

function useInit<T>(from: T) {
  const reduce = useReducedMotion();
  return reduce ? false : from;
}

/** ₹1 lakh today vs what it buys in 10 years at 6% inflation (amber = inflation, BR-04). */
function Inflation({ v }: VP) {
  const later = 1 / Math.pow(1.06, 10); // 0.558
  const init = useInit({ scaleX: 0 });
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-3 px-5">
      <Chip className="p-3.5">
        <p className="text-[12px] font-semibold text-navy">{v.today}</p>
        <motion.div
          className="mt-2 h-2.5 origin-left rounded-full bg-sky"
          initial={init}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease }}
        />
      </Chip>
      <Chip className="p-3.5">
        <p className="text-[12px] font-semibold text-navy">{v.later}</p>
        <div className="mt-2 h-2.5 rounded-full">
          <motion.div
            className="h-full origin-left rounded-full bg-amber transition-transform duration-700 group-hover:scale-x-[0.92]"
            style={{ width: `${later * 100}%` }}
            initial={init}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.25, ease }}
          />
        </div>
        <p className="mt-1.5 text-[10px] text-navy/55">{v.atInflation}</p>
      </Chip>
    </div>
  );
}

/** ₹5,000 a month at 12%: value at 5, 10, 15, 20 years. */
function Compounding({ v, units }: VP) {
  const pts = [5, 10, 15, 20].map((y) => ({ y, val: sipValue(5000, y) }));
  const max = pts[pts.length - 1].val;
  const init = useInit({ scaleY: 0 });
  return (
    <div className="absolute inset-x-5 bottom-0 top-6 flex items-end gap-3">
      {pts.map((p, i) => (
        <div key={p.y} className="flex h-full flex-1 flex-col items-center justify-end">
          <span className="tabular mb-1.5 text-[10px] font-semibold text-navy/70">{rupeesShort(p.val, units)}</span>
          <motion.div
            className={`w-full origin-bottom rounded-t-[8px] transition-[filter] duration-500 ${
              i === pts.length - 1 ? "bg-forest" : "bg-forest/35 group-hover:bg-forest/50"
            }`}
            style={{ height: `${(p.val / max) * 70}%` }}
            initial={init}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: i * 0.1, ease }}
          />
          <span className="py-2 text-[10px] text-navy/55">
            {p.y} {v.years}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Twelve months, a tick each time the SIP goes in. */
function Discipline({ v }: VP) {
  const init = useInit({ scale: 0, opacity: 0 });
  return (
    <div className="absolute inset-0 flex flex-col justify-center px-5">
      <Chip className="p-4">
        <p className="text-[12px] font-semibold text-navy">{v.sipDay}</p>
        <div className="mt-3 grid grid-cols-6 gap-2">
          {v.months.map((m, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <motion.span
                className="grid size-7 place-items-center rounded-full bg-forest text-white transition-transform duration-300 group-hover:scale-105"
                initial={init}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.2 + i * 0.06 }}
              >
                <Check size={13} weight="bold" />
              </motion.span>
              <span className="text-[9px] text-navy/55">{m}</span>
            </div>
          ))}
        </div>
      </Chip>
    </div>
  );
}

/** One fund, many sectors. Shares are an illustration, not a real fund. */
function Diversification({ v }: VP) {
  const shares = [28, 16, 12, 14, 10, 20];
  const colors = ["bg-forest", "bg-sky", "bg-leaf", "bg-navy", "bg-amber", "bg-[#9db7cf]"];
  const init = useInit({ scaleX: 0 });
  return (
    <div className="absolute inset-0 flex flex-col justify-center px-5">
      <Chip className="p-4">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-semibold text-navy">1 fund</p>
          <span className="rounded-full bg-wash px-2 py-0.5 text-[10px] text-navy/60">{v.example}</span>
        </div>
        <motion.div
          className="mt-3 flex h-3 origin-left gap-[3px] overflow-hidden rounded-full"
          initial={init}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease }}
        >
          {shares.map((s, i) => (
            <span key={i} className={`${colors[i]} h-full`} style={{ width: `${s}%` }} />
          ))}
        </motion.div>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
          {v.sectors.map((s, i) => (
            <span key={s} className="flex items-center gap-1.5 text-[10px] text-navy/70">
              <span className={`size-2 rounded-full ${colors[i]}`} />
              {s}
            </span>
          ))}
        </div>
      </Chip>
    </div>
  );
}
