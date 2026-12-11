"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Coins, HandCoins, MagnifyingGlass, Scales, Target, type Icon } from "@phosphor-icons/react";
import type { Dict, Locale } from "@/i18n";
import { rupees, rupeesShort, sipSeries } from "@/lib/money";
import { ParallaxImg, Reveal, ScrollScale, Tilt } from "./motion";
import { SectionHead } from "./ui";

const ease = [0.16, 1, 0.3, 1] as const;
type V = Dict["services"]["v"];

/*
  Brief A-04. Bento, 3 columns:
    [ SIP graphic (2 wide)               ][ Review         ]
    [ Goal: plan | new home photo      (full width)      ]
    [ Policy  ][ Monthly income: plan | young family     ]
  Photos: a family home and a young family, from Unsplash (public/photos/CREDITS.json).
*/
export default function ServicesBento({ lang, t, units }: { lang: Locale; t: Dict["services"]; units: Dict["units"] }) {
  const [sip, goal, swp, review, policy] = t.items;
  const href = `/${lang}#talk`;
  const v = t.v;

  return (
    <section id="services" className="relative isolate scroll-mt-24 overflow-hidden bg-wash py-20 md:py-28">
      <div aria-hidden className="bg-dots absolute inset-0 -z-10" />
      <div aria-hidden className="absolute -left-40 top-16 -z-10 size-[480px] rounded-full bg-leaf/20 blur-[120px]" />
      <div aria-hidden className="absolute -right-20 top-1/3 -z-10 size-[420px] rounded-full bg-amber/20 blur-[120px]" />
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <SectionHead tag={t.tag} title={t.title} />

        <ScrollScale from={0.95}>
          <div className="mt-14 grid grid-cols-1 gap-5 md:auto-rows-[360px] md:grid-cols-3">
            {/* SIP: big growth graphic */}
            <Cell className="md:col-span-2" delay={0}>
              <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] bg-navy p-7 text-white md:p-9">
                <div className="relative z-10 flex items-start justify-between gap-6">
                  <Head Icon={Coins} accent="#4bd34f" ink="#14213d" name={sip.name} line={sip.line} dark />
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="font-display tabular text-3xl font-semibold text-leaf md:text-4xl">{rupees(5000)}</p>
                    <p className="text-sm text-white/60">{v.perMonth}</p>
                  </div>
                </div>
                <SipGrowth v={v} units={units} />
              </div>
            </Cell>

            {/* Review */}
            <Cell delay={0.06}>
              <div className="flex h-full flex-col rounded-[28px] border border-line bg-white p-7">
                <ReviewGraphic v={v} />
                <Head Icon={MagnifyingGlass} accent="#4f98e5" ink="#ffffff" name={review.name} line={review.line} />
              </div>
            </Cell>

            {/* Goal: full row, plan left, photo right (2:1, matches the photo) */}
            <Cell className="md:col-span-3" delay={0.04}>
              <SplitPhoto src="/photos/new-home.webp" alt={v.homeAlt} position="center 55%" panel="bg-navy" reverse cols="md:grid-cols-[1fr_1.55fr]">
                <GoalRing v={v} />
                <div className="mt-6">
                  <Head Icon={Target} accent="#f4a81d" ink="#14213d" name={goal.name} line={goal.line} dark />
                  <More href={href} interest="goal" cta={t.enquire} />
                </div>
              </SplitPhoto>
            </Cell>

            {/* Policy */}
            <Cell delay={0.04}>
              <div className="flex h-full flex-col rounded-[28px] border border-line bg-[#fff8e8] p-7">
                <PolicyGraphic v={v} />
                <Head Icon={Scales} accent="#00395c" ink="#ffffff" name={policy.name} line={policy.line} />
              </div>
            </Cell>

            {/* Monthly income: retirement, photo panel close to the photo's 4:3 */}
            <Cell className="md:col-span-2" delay={0.08}>
              <SplitPhoto src="/photos/young-family.webp" alt={v.familyAlt} position="50% 35%" panel="bg-[#0c4a35]" reverse cols="md:grid-cols-[1fr_1fr]">
                <Head Icon={HandCoins} accent="#4bd34f" ink="#14213d" name={swp.name} line={swp.line} dark />
                <Payouts v={v} />
                <More href={href} interest="swp" cta={t.enquire} />
              </SplitPhoto>
            </Cell>
          </div>
        </ScrollScale>

        <div className="mt-10 text-center">
          <a
            href={`/${lang}#services`}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-navy px-6 text-[15px] font-semibold text-white transition-colors hover:bg-forest"
          >
            {t.all}
            <ArrowRight size={16} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Cell({ children, className = "", delay }: { children: ReactNode; className?: string; delay: number }) {
  return (
    <Reveal delay={delay} className={`min-h-[340px] ${className}`}>
      <Tilt className="group h-full rounded-[28px] shadow-[0_30px_60px_-45px_rgb(20_33_61/0.5)] transition-shadow duration-500 hover:shadow-[0_40px_80px_-40px_rgb(20_33_61/0.55)]" max={2.5}>
        {children}
      </Tilt>
    </Reveal>
  );
}

function Head({
  Icon,
  accent,
  ink,
  name,
  line,
  dark,
}: {
  Icon: Icon;
  accent: string;
  ink: string;
  name: string;
  line: string;
  dark?: boolean;
}) {
  return (
    <div className="flex gap-4">
      <span
        className="grid size-12 shrink-0 place-items-center rounded-[16px] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105"
        style={{ background: accent, color: ink }}
      >
        <Icon size={24} weight="duotone" />
      </span>
      <div>
        <h3 className={`font-display text-xl font-semibold md:text-[1.45rem] ${dark ? "text-white" : "text-navy"}`}>{name}</h3>
        <p className={`mt-1 max-w-[42ch] text-[15px] leading-relaxed ${dark ? "text-white/80" : "text-navy/65"}`}>{line}</p>
      </div>
    </div>
  );
}

/** "Enquire": scrolls to the form and pre-selects this service there (brief C-01). */
function More({ href, interest, cta }: { href: string; interest: string; cta: string }) {
  return (
    <a
      href={href}
      data-interest={interest}
      className="relative z-10 mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/12 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-white hover:text-navy"
    >
      {cta}
      <ArrowUpRight size={14} weight="bold" />
    </a>
  );
}

/** Photo in its own panel beside the copy, so faces are never under text. */
function SplitPhoto({
  src,
  alt,
  position,
  panel,
  reverse,
  cols,
  children,
}: {
  src: string;
  alt: string;
  position: string;
  panel: string;
  reverse?: boolean;
  cols: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`grid h-full overflow-hidden rounded-[28px] text-white ${panel} ${cols}`}
    >
      <div className={`relative min-h-[240px] overflow-hidden ${reverse ? "md:order-2" : ""}`}>
        <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
          <ParallaxImg src={src} alt={alt} position={position} className="absolute inset-0" amount={12} />
        </div>
      </div>
      <div className="flex flex-col justify-center p-7 md:p-9">{children}</div>
    </div>
  );
}

/** Year by year: invested (sky) under growth (leaf). Illustrative only. */
function SipGrowth({ v, units }: { v: V; units: Dict["units"] }) {
  const reduce = useReducedMotion();
  const data = sipSeries(5000, 15).slice(1);
  const max = data[data.length - 1].value;
  return (
    <div className="relative mt-6 flex flex-1 flex-col justify-end">
      <div className="flex h-full min-h-[120px] items-end gap-[3px] sm:gap-1.5">
        {data.map((d, i) => (
          <div key={d.year} className="group/b relative flex h-full flex-1 flex-col justify-end">
            <motion.div
              className="flex w-full origin-bottom flex-col justify-end overflow-hidden rounded-t-[6px] transition-[filter] duration-300 group-hover/b:brightness-125"
              style={{ height: `${(d.value / max) * 100}%` }}
              initial={reduce ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.2 + i * 0.05, ease }}
            >
              <div className="w-full flex-1 bg-leaf" />
              <div className="w-full bg-sky" style={{ height: `${(d.invested / d.value) * 100}%` }} />
            </motion.div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-white/70">
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-sky" />
            {rupeesShort(5000 * 12 * 15, units)}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-leaf" />
            <span className="font-semibold text-white">{rupeesShort(max, units)}</span> {v.inYears}
          </span>
        </span>
        <span>{v.est}</span>
      </div>
    </div>
  );
}

/** Progress ring toward a goal. */
function GoalRing({ v }: { v: V }) {
  const reduce = useReducedMotion();
  const R = 52;
  return (
    <div className="flex items-center gap-4 self-start rounded-[22px] bg-white/12 p-3 pr-5 ring-1 ring-white/25 backdrop-blur-md">
      <svg viewBox="0 0 120 120" className="size-20 -rotate-90 md:size-[88px]" aria-hidden>
        <circle cx="60" cy="60" r={R} fill="none" stroke="rgb(255 255 255 / 0.25)" strokeWidth="12" />
        <motion.circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          stroke="#f4a81d"
          strokeWidth="12"
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 0.38 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease, delay: 0.3 }}
        />
      </svg>
      <div className="leading-tight text-white">
        <p className="font-display text-3xl font-semibold">38%</p>
        <p className="mt-1 text-sm font-semibold">{v.goalName}</p>
        <p className="text-[13px] text-white/75">
          {v.target} · {v.onTrack}
        </p>
      </div>
    </div>
  );
}

/** Nine scattered funds settle into four clear ones. */
function ReviewGraphic({ v }: { v: V }) {
  const reduce = useReducedMotion();
  const before = [
    [10, 16], [30, 6], [50, 20], [70, 8], [88, 22], [20, 40], [42, 44], [62, 36], [82, 48],
  ];
  const after = [
    [16, 26], [39, 26], [62, 26], [85, 26], [16, 26], [39, 26], [62, 26], [85, 26], [62, 26],
  ];
  const colors = ["#4f98e5", "#f4a81d", "#4f98e5", "#f4a81d", "#9db7cf", "#4f98e5", "#f4a81d", "#9db7cf", "#4f98e5"];
  return (
    <div className="relative mb-6 flex-1">
      <div className="relative h-full min-h-[130px] overflow-hidden rounded-[20px] bg-[#eaf2fb]">
        {before.map(([x, y], i) => (
          <motion.span
            key={i}
            className="absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-white md:size-10"
            style={{ left: `${x}%`, top: `${y + 20}%`, background: colors[i] }}
            initial={false}
            whileInView={
              reduce
                ? undefined
                : {
                    left: `${after[i][0]}%`,
                    top: `${after[i][1] + 20}%`,
                    background: "#0f7a52",
                    scale: i < 4 ? 1.3 : 0.2,
                    opacity: i < 4 ? 1 : 0,
                  }
            }
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 1.1, delay: 0.6 + i * 0.05, ease }}
          />
        ))}
        <div className="absolute inset-x-4 bottom-3 flex justify-between text-[13px] font-semibold">
          <span className="text-navy/60">
            {v.before}: 9 {v.funds}
          </span>
          <span className="text-forest">
            {v.after}: 4 {v.funds}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Neutral A/B (brief E-08): paid vs received, no verdict. */
function PolicyGraphic({ v }: { v: V }) {
  const reduce = useReducedMotion();
  const cols = [
    { label: v.optionA, paid: 0.6, got: 0.74, tone: "#14213d" },
    { label: v.optionB, paid: 0.6, got: 0.9, tone: "#0f7a52" },
  ];
  return (
    <div className="mb-6 flex flex-1 flex-col">
      <div className="flex min-h-[110px] flex-1 items-end justify-around gap-6 rounded-[20px] bg-white/80 px-5 pt-4">
        {cols.map((c, i) => (
          <div key={c.label} className="flex h-full flex-1 flex-col items-center justify-end">
            <div className="flex h-full w-full items-end justify-center gap-2">
              {[
                { h: c.paid, bg: "#4f98e5" },
                { h: c.got, bg: c.tone },
              ].map((b, k) => (
                <motion.span
                  key={k}
                  className="w-full max-w-[38px] origin-bottom rounded-t-[8px]"
                  style={{ height: `${b.h * 100}%`, background: b.bg }}
                  initial={reduce ? false : { scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.3 + i * 0.2 + k * 0.1, ease }}
                />
              ))}
            </div>
            <span className="py-2 text-[13px] font-semibold text-navy">{c.label}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 flex items-center justify-center gap-4 text-[12px] text-navy/65">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-sky" />
          {v.paid}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-navy" />
          {v.received}
        </span>
      </p>
    </div>
  );
}

/** Monthly payouts landing, one after another. */
function Payouts({ v }: { v: V }) {
  const reduce = useReducedMotion();
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      {v.months.map((m, i) => (
        <motion.span
          key={m}
          className="tabular inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-navy"
          initial={reduce ? false : { opacity: 0, y: 14, scale: 0.9 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 + i * 0.25, ease }}
        >
          <span className="text-navy/55">{m}</span>
          <span className="text-forest">+{rupees(25000)}</span>
        </motion.span>
      ))}
    </div>
  );
}
