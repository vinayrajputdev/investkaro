"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { ArrowRight, ArrowUpRight, Warning } from "@phosphor-icons/react";
import type { Dict, Locale } from "@/i18n";
import { rupees, rupeesShort, sipSeries } from "@/lib/money";
import { ScrollScale } from "./motion";
import { SectionHead } from "./ui";

const KEY = "ik-quick-sip";
const ease = [0.16, 1, 0.3, 1] as const;

type Mode = "sip" | "lump";
type State = { mode: Mode; amount: number; years: number; rate: number };
const START: State = { mode: "sip", amount: 5000, years: 15, rate: 12 };

/** Lump sum grows once a year: value at each year end. */
function lumpSeries(amount: number, years: number, annual: number) {
  return Array.from({ length: years }, (_, i) => ({
    year: i + 1,
    invested: amount,
    value: amount * Math.pow(1 + annual, i + 1),
  }));
}

// Brief A-02 (quick SIP), A-08 (illustrative note), L-02 (values survive a language switch).
export default function SipCalculator({
  lang,
  t,
  units,
}: {
  lang: Locale;
  t: Dict["calc"];
  units: Dict["units"];
}) {
  const [s, setS] = useState<State>(START);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after mount; storage is not available during render
      if (raw) setS({ ...START, ...JSON.parse(raw) });
    } catch {}
  }, []);

  const update = (patch: Partial<State>) =>
    setS((prev) => {
      const next = { ...prev, ...patch };
      if (patch.mode && patch.mode !== prev.mode)
        next.amount = patch.mode === "sip" ? 5000 : 200000;
      try {
        sessionStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });

  const series = useMemo(
    () =>
      s.mode === "sip"
        ? sipSeries(s.amount, s.years, s.rate / 100).slice(1)
        : lumpSeries(s.amount, s.years, s.rate / 100),
    [s],
  );
  const last = series[series.length - 1];
  const invested = last.invested;
  const value = last.value;
  const gain = Math.max(0, value - invested);

  const amountRange =
    s.mode === "sip"
      ? { min: 500, max: 100000, step: 500 }
      : { min: 10000, max: 5000000, step: 10000 };

  return (
    <section
      id="calculator"
      className="grain relative isolate scroll-mt-24 overflow-hidden bg-navy py-20 md:py-28"
    >
      <div aria-hidden className="bg-grid-dark absolute inset-0 -z-10" />
      <div
        aria-hidden
        className="absolute -right-32 top-24 -z-10 size-[520px] rounded-full bg-sky/30 blur-[130px]"
      />
      <div
        aria-hidden
        className="absolute -left-32 bottom-0 -z-10 size-[480px] rounded-full bg-leaf/25 blur-[130px]"
      />
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <SectionHead tag={t.tag} title={t.title} tone="dark" />

        <ScrollScale className="mt-10 md:mt-12">
          <div className="grid overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_50px_100px_-40px_rgb(0_0_0/0.6)] ring-1 ring-white/10 lg:grid-cols-[1fr_1.1fr]">
            {/* inputs */}
            <div className="p-6 md:p-8">
              <Toggle
                mode={s.mode}
                t={t}
                onChange={(mode) => update({ mode })}
              />

              <div className="mt-6 grid gap-6">
                <Slider
                  label={s.mode === "sip" ? t.monthly : t.lump}
                  display={rupees(s.amount)}
                  value={s.amount}
                  {...amountRange}
                  onChange={(amount) => update({ amount })}
                >
                  <Presets
                    values={
                      s.mode === "sip"
                        ? [1000, 5000, 10000, 25000]
                        : [50000, 200000, 500000, 1000000]
                    }
                    current={s.amount}
                    format={(n) => rupeesShort(n, units)}
                    onPick={(amount) => update({ amount })}
                  />
                </Slider>
                <Slider
                  label={t.years}
                  display={`${s.years} ${t.yearsUnit}`}
                  value={s.years}
                  min={1}
                  max={40}
                  step={1}
                  onChange={(years) => update({ years })}
                >
                  <Presets
                    values={[5, 10, 15, 20, 25]}
                    current={s.years}
                    format={(n) => `${n} ${t.yearsUnit}`}
                    onPick={(years) => update({ years })}
                  />
                </Slider>
                <Slider
                  label={t.rate}
                  display={`${s.rate}%`}
                  value={s.rate}
                  min={4}
                  max={20}
                  step={0.5}
                  onChange={(rate) => update({ rate })}
                />
              </div>

              {s.rate > 15 && (
                <p
                  role="note"
                  className="mt-6 flex items-start gap-2 rounded-[14px] bg-amber/15 px-4 py-3 text-sm text-navy"
                >
                  <Warning
                    size={18}
                    weight="fill"
                    className="mt-0.5 shrink-0 text-[#a86a00]"
                  />
                  {t.warn}
                </p>
              )}
            </div>

            {/* result */}
            <div className="flex flex-col border-t border-line bg-wash p-6 md:p-8 lg:border-l lg:border-t-0">
              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <Stat
                  label={t.invested}
                  value={
                    <Counter
                      value={invested}
                      format={(n) => rupeesShort(n, units)}
                    />
                  }
                  dot="bg-sky"
                />
                <Stat
                  label={t.gain}
                  value={
                    <Counter
                      value={gain}
                      format={(n) => rupeesShort(n, units)}
                    />
                  }
                  dot="bg-forest"
                />
                <Stat
                  label={t.value}
                  value={
                    <Counter
                      value={value}
                      format={(n) => rupeesShort(n, units)}
                    />
                  }
                  strong
                />
              </dl>

              <Ring invested={invested} value={value} t={t} />

              <Chart series={series} t={t} units={units} />

              <p className="mt-3 text-[13px] leading-relaxed text-navy/60">
                {t.note}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`/${lang}#talk`}
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-amber px-6 text-[15px] font-semibold text-navy transition-transform active:scale-[0.97]"
                >
                  {t.discuss}
                  <ArrowRight
                    size={16}
                    weight="bold"
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </a>
                <a
                  href={`/${lang}#calculator`}
                  className="inline-flex h-12 items-center gap-1.5 rounded-full border border-line bg-white px-6 text-[15px] font-semibold text-navy transition-colors hover:border-navy/30"
                >
                  {t.full}
                  <ArrowUpRight size={15} weight="bold" />
                </a>
              </div>
            </div>
          </div>
        </ScrollScale>
      </div>
    </section>
  );
}

function Toggle({
  mode,
  t,
  onChange,
}: {
  mode: Mode;
  t: Dict["calc"];
  onChange: (m: Mode) => void;
}) {
  const opts: Mode[] = ["sip", "lump"];
  return (
    <div
      role="radiogroup"
      className="relative inline-flex rounded-full bg-wash p-1"
    >
      {opts.map((o) => {
        const on = o === mode;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o)}
            className={`relative z-10 h-10 rounded-full px-5 text-sm font-semibold transition-colors ${
              on ? "text-white" : "text-navy/65 hover:text-navy"
            }`}
          >
            {on && (
              <motion.span
                layoutId="calc-mode"
                className="absolute inset-0 -z-10 rounded-full bg-navy"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            {t.modes[o]}
          </button>
        );
      })}
    </div>
  );
}

function Slider({
  label,
  display,
  value,
  min,
  max,
  step,
  onChange,
  children,
}: {
  label: string;
  display: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  children?: React.ReactNode;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <label className="block">
        <span className="flex items-baseline justify-between gap-4">
          <span className="text-[15px] font-medium text-navy/70">{label}</span>
          <span className="font-display tabular rounded-full bg-moss px-3 py-1 text-[15px] font-semibold text-forest">
            {display}
          </span>
        </span>
        <input
          type="range"
          className="leaf-range mt-2.5 w-full"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={display}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ "--fill": `${pct}%` } as CSSProperties}
        />
      </label>
      {children}
    </div>
  );
}

function Stat({
  label,
  value,
  dot,
  strong,
}: {
  label: string;
  value: React.ReactNode;
  dot?: string;
  strong?: boolean;
}) {
  return (
    <div className={strong ? "col-span-2 sm:col-span-1" : undefined}>
      <dt className="flex items-center gap-1.5 text-[12px] text-navy/60">
        {dot && <span className={`size-2 rounded-full ${dot}`} />}
        {label}
      </dt>
      <dd
        className={`font-display tabular mt-1 font-semibold ${strong ? "text-[1.6rem] text-forest md:text-[1.9rem]" : "text-xl text-navy md:text-2xl"}`}
      >
        {value}
      </dd>
    </div>
  );
}

/** Number that counts to its new value; formats every frame. */
function Counter({
  value,
  format,
}: {
  value: number;
  format: (n: number) => string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const mv = useMotionValue(value);
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.5, ease });
    return () => c.stop();
  }, [value, reduce, mv]);
  useMotionValueEvent(mv, "change", (v) => {
    if (ref.current) ref.current.textContent = format(v);
  });
  return <span ref={ref}>{format(value)}</span>;
}

function Presets({
  values,
  current,
  format,
  onPick,
}: {
  values: number[];
  current: number;
  format: (n: number) => string;
  onPick: (n: number) => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {values.map((v) => {
        const on = v === current;
        return (
          <button
            key={v}
            type="button"
            onClick={() => onPick(v)}
            aria-pressed={on}
            className={`tabular h-8 rounded-full px-3.5 text-[13px] font-semibold transition-[background-color,color,transform] active:scale-95 ${
              on
                ? "bg-navy text-white"
                : "bg-wash text-navy/70 hover:bg-moss hover:text-forest"
            }`}
          >
            {format(v)}
          </button>
        );
      })}
    </div>
  );
}

/** Invested vs gain as a ring, with the growth multiple in the middle. */
function Ring({
  invested,
  value,
  t,
}: {
  invested: number;
  value: number;
  t: Dict["calc"];
}) {
  const reduce = useReducedMotion();
  const share = value > 0 ? Math.min(1, invested / value) : 1;
  const mult = invested > 0 ? value / invested : 1;
  const R = 44;
  const tr = reduce ? { duration: 0 } : { duration: 0.6, ease };
  return (
    <div className="mt-5 flex items-center gap-4 rounded-[20px] bg-white p-3 ring-1 ring-line">
      <div className="relative size-[80px] shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke="#0f7a52"
            strokeWidth="11"
          />
          <motion.circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke="#4f98e5"
            strokeWidth="11"
            initial={false}
            animate={{ pathLength: share }}
            transition={tr}
          />
        </svg>
        <span className="font-display tabular absolute inset-0 grid place-items-center text-[1.05rem] font-semibold text-navy">
          <Counter value={mult} format={(n) => `${n.toFixed(1)}x`} />
        </span>
      </div>
      <p className="text-[15px] leading-snug text-navy/70">
        {t.grows}{" "}
        <span className="font-display tabular text-[1.35rem] font-semibold text-forest">
          <Counter value={mult} format={(n) => n.toFixed(1)} />
        </span>{" "}
        {t.times}
      </p>
    </div>
  );
}

/** Stacked bars per year: invested (sky) under gain (forest). BR-04 colours.
    Move the pointer (or a finger) across to read any year. */
function Chart({
  series,
  t,
  units,
}: {
  series: { year: number; invested: number; value: number }[];
  t: Dict["calc"];
  units: Dict["units"];
}) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const max = series[series.length - 1].value || 1;
  // Keep the bar count readable: at most 20 bars.
  const stride = Math.ceil(series.length / 20);
  const bars = series.filter((_, i) => (series.length - 1 - i) % stride === 0);
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = Math.floor(((e.clientX - r.left) / r.width) * bars.length);
    setHover(Math.max(0, Math.min(bars.length - 1, k)));
  };
  const h = hover !== null && hover < bars.length ? bars[hover] : null;
  const left = hover !== null ? ((hover + 0.5) / bars.length) * 100 : 0;

  return (
    <div className="mt-4">
      <div
        className="relative h-[170px] cursor-crosshair touch-pan-y select-none pt-14"
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setHover(null)}
      >
        {h && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-[12px] bg-navy px-3 py-2 text-[12px] text-white shadow-lg"
            style={{ left: `clamp(70px, ${left}%, calc(100% - 70px))` }}
          >
            <p className="font-semibold">
              {t.year} {h.year}
            </p>
            <p className="tabular text-white/75">
              <span className="mr-1 inline-block size-2 rounded-full bg-sky" />
              {rupeesShort(h.invested, units)}
              <span className="ml-3 mr-1 inline-block size-2 rounded-full bg-leaf" />
              <span className="font-semibold text-white">
                {rupeesShort(h.value, units)}
              </span>
            </p>
          </div>
        )}
        <div className="flex h-full items-end gap-[3px] md:gap-1.5" aria-hidden>
          {bars.map((b, i) => {
            const total = (b.value / max) * 100;
            const inv = (Math.min(b.invested, b.value) / max) * 100;
            const dim = hover !== null && i > hover;
            return (
              <div
                key={b.year}
                className="relative flex h-full flex-1 flex-col justify-end"
              >
                {hover === i && (
                  <span className="absolute inset-x-1/2 -top-2 bottom-0 w-px -translate-x-1/2 bg-navy/25" />
                )}
                <motion.div
                  className="relative flex w-full origin-bottom flex-col justify-end overflow-hidden rounded-t-[6px]"
                  initial={false}
                  animate={{
                    height: `${Math.max(total, 1.5)}%`,
                    opacity: dim ? 0.3 : 1,
                    scaleX: hover === i ? 1.15 : 1,
                  }}
                  transition={
                    reduce ? { duration: 0 } : { duration: 0.45, ease }
                  }
                >
                  <div className="w-full flex-1 bg-forest" />
                  <div
                    className="w-full bg-sky"
                    style={{
                      height: `${(inv / Math.max(total, 0.01)) * 100}%`,
                    }}
                  />
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-2 text-[12px] text-navy/45">{t.hover}</p>
    </div>
  );
}
