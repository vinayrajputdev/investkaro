"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import {
  ArrowRight,
  Bell,
  BookOpenText,
  Calculator,
  CheckCircle,
  IdentificationCard,
  MapPin,
  Scales,
  Target,
  Translate,
} from "@phosphor-icons/react";
import type { Dict, Locale } from "@/i18n";
import { rupees, rupeesShort, sipSeries, sipValue } from "@/lib/money";
import { Magnetic, useWide } from "./motion";

const ease = [0.16, 1, 0.3, 1] as const;

export default function Hero({ lang, t, units }: { lang: Locale; t: Dict["hero"]; units: Dict["units"] }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });

  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [mx, my, reduce]);

  // Scroll out: copy lifts and fades, the phone sinks a little slower than the page.
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Phones skip the lift and sink: on a narrow column they open a gap above the mockup.
  const wide = useWide();
  const still = reduce || !wide;
  const copyY = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [0, -90]);
  const copyO = useTransform(scrollYProgress, [0, 0.7], reduce ? [1, 1] : [1, 0.2]);
  const phoneY = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [0, 70]);

  const init = reduce ? false : { opacity: 0, y: 24 };
  const trustIcons = [IdentificationCard, Translate, MapPin];

  return (
    <section ref={ref} className="grain relative isolate overflow-hidden bg-navy" aria-labelledby="hero-title">
      {/* Time-lapse of shoots growing (Mixkit, free licence). Paused for reduced motion. */}
      <HeroVideo reduce={!!reduce} />
      {/* Navy wash keeps white text at AA contrast; brand tint on the right. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(14_24_46/0.92)_0%,rgb(14_24_46/0.78)_42%,rgb(14_24_46/0.35)_100%)]" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-[rgb(14_24_46/0.7)] to-transparent" />
      <div aria-hidden className="absolute -bottom-40 right-0 -z-10 size-[560px] rounded-full bg-leaf/25 blur-[130px]" />

      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-6 px-6 pt-28 md:px-10 sm:gap-12 sm:pt-32 lg:grid-cols-[1.08fr_1fr] lg:gap-8 lg:pt-40">
        <motion.div style={{ y: copyY, opacity: copyO }} className="pb-4 text-center lg:self-center lg:pb-28 lg:text-left">
          <motion.h1
            id="hero-title"
            initial={init}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08, ease }}
            className="font-display mx-auto text-[2.6rem] sm:max-w-[13ch] lg:mx-0 font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-[3.6rem] lg:text-[4.5rem]"
          >
            {t.title}
          </motion.h1>
          <motion.p
            initial={init}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.16, ease }}
            className="mt-5 text-lg leading-relaxed text-white/80 sm:mx-auto sm:max-w-[44ch] md:text-xl lg:mx-0"
          >
            {t.sub}
          </motion.p>
          <motion.div
            initial={init}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.24, ease }}
            className="mt-8 grid gap-3 sm:flex sm:flex-wrap sm:justify-center lg:justify-start"
          >
            <Magnetic className="flex w-full sm:inline-flex sm:w-auto">
              <a
                href={`/${lang}/calculators/mutual-fund-planner`}
                className="group inline-flex h-[52px] w-full items-center justify-center gap-3 sm:w-auto sm:justify-start rounded-full bg-amber pl-6 pr-1.5 font-semibold text-navy shadow-[0_14px_30px_-14px_rgb(20_33_61/0.55)] transition-transform active:scale-[0.97]"
              >
                {t.calc}
                <span className="grid size-10 place-items-center rounded-full bg-navy text-white transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight size={18} weight="bold" />
                </span>
              </a>
            </Magnetic>
            <Magnetic strength={0.18} className="flex w-full sm:inline-flex sm:w-auto">
              <a
                href={`/${lang}#learn`}
                className="inline-flex h-[52px] w-full items-center justify-center rounded-full sm:w-auto bg-white/10 px-6 font-semibold text-white ring-1 ring-white/35 backdrop-blur-md transition-colors hover:bg-white hover:text-navy active:scale-[0.97]"
              >
                {t.learn}
              </a>
            </Magnetic>
          </motion.div>

          {/* Where the reference shows partner logos, we show plain facts. */}
          <motion.ul
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-8 hidden flex-wrap justify-center gap-x-6 gap-y-2 sm:mt-14 sm:flex sm:gap-x-8 sm:gap-y-3 lg:justify-start"
          >
            {t.trust.map((item, i) => {
              const I = trustIcons[i];
              return (
                <li key={item} className="flex items-center gap-2 text-[15px] font-semibold text-white/85">
                  <I size={22} weight="duotone" className="text-leaf" />
                  {item}
                </li>
              );
            })}
          </motion.ul>
        </motion.div>

        <motion.div style={{ y: phoneY }}>
          <PhoneScene t={t.app} units={units} sx={sx} sy={sy} reduce={!!reduce} />
        </motion.div>
      </div>
    </section>
  );
}

function HeroVideo({ reduce }: { reduce: boolean }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (reduce) v.current?.pause();
  }, [reduce]);
  return (
    <video
      ref={v}
      aria-hidden
      className="absolute inset-0 -z-20 size-full object-cover"
      src="/media/hero-grow.mp4"
      poster="/photos/hero-poster.webp"
      autoPlay={!reduce}
      muted
      loop
      playsInline
      preload="metadata"
    />
  );
}

function Drift({
  children,
  sx,
  sy,
  depth,
  className,
  delay,
  reduce,
}: {
  children: ReactNode;
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  depth: number;
  className: string;
  delay: number;
  reduce: boolean;
}) {
  const x = useTransform(sx, (v) => v * depth);
  const y = useTransform(sy, (v) => v * depth);
  return (
    <motion.div style={{ x, y }} className={className}>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 30, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, delay, ease }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function PhoneScene({
  t,
  units,
  sx,
  sy,
  reduce,
}: {
  t: Dict["hero"]["app"];
  units: Dict["units"];
  sx: MotionValue<number>;
  sy: MotionValue<number>;
  reduce: boolean;
}) {
  const value = sipValue(5000, 15);
  const series = sipSeries(5000, 15).filter((_, i) => i % 3 === 0);
  const max = series[series.length - 1].value;
  const short = (v: number) => rupeesShort(v, units);
  const quickIcons = [Calculator, Target, Scales, BookOpenText];

  return (
    <div className="relative mx-auto h-[560px] w-full max-w-[520px] sm:h-[600px] lg:ml-auto lg:mr-0 lg:h-full lg:min-h-[600px] lg:translate-x-10 xl:translate-x-16">
      {/* Phone, cropped by the bottom of the hero like the reference. */}
      <Drift sx={sx} sy={sy} depth={-10} delay={0.2} reduce={reduce} className="absolute -bottom-10 left-1/2 w-[300px] -translate-x-1/2 sm:w-[320px]">
        <div className="rounded-[46px] bg-navy p-[10px] shadow-[0_50px_100px_-40px_rgb(10_30_60/0.7)]">
          <div className="relative h-[540px] overflow-hidden rounded-[37px] bg-wash">
            <div className="absolute left-1/2 top-3 h-6 w-24 -translate-x-1/2 rounded-full bg-navy" />
            <div className="flex items-center justify-between px-6 pt-4 text-[11px] font-semibold text-navy">
              <span>9:41</span>
              <span className="tabular">5G</span>
            </div>

            <div className="mt-6 flex items-center justify-between px-5">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/mark.svg" alt="" className="size-9 rounded-xl" />
                <div className="leading-tight">
                  <p className="text-[11px] text-navy/55">InvestKaro</p>
                  <p className="text-[13px] font-semibold text-navy">{t.hello}</p>
                </div>
              </div>
              <span className="grid size-9 place-items-center rounded-full bg-white text-navy ring-1 ring-line">
                <Bell size={16} weight="bold" />
              </span>
            </div>

            <div className="bg-brand mx-4 mt-5 rounded-[20px] p-4 text-navy">
              <div className="flex items-center justify-between text-[12px] font-semibold">
                <span>{t.goal}</span>
                <span className="rounded-full bg-white/50 px-2 py-0.5">{t.goalYear}</span>
              </div>
              <p className="mt-3 text-[11px] text-navy/70">{t.estimate}</p>
              <p className="font-display tabular text-[28px] font-semibold leading-tight">{short(value)}</p>
              <p className="mt-0.5 text-[10px] text-navy/70">{t.illustrative}</p>
            </div>

            <div className="mx-4 mt-4 grid grid-cols-4 gap-2">
              {t.quick.map((q, i) => {
                const I = quickIcons[i];
                return (
                  <div key={q} className="flex flex-col items-center gap-1.5 rounded-[14px] bg-white py-2.5 ring-1 ring-line">
                    <I size={18} weight="duotone" className="text-forest" />
                    <span className="text-[10px] font-medium text-navy/75">{q}</span>
                  </div>
                );
              })}
            </div>

            <div className="mx-4 mt-4 rounded-[16px] bg-white p-3.5 ring-1 ring-line">
              <p className="text-[12px] font-semibold text-navy">{t.mySips}</p>
              <ul className="mt-2 grid gap-2.5">
                {t.sips.map((s) => (
                  <li key={s.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2.5">
                      <span className="grid size-8 place-items-center rounded-full bg-moss text-forest">
                        <Target size={15} weight="bold" />
                      </span>
                      <span className="leading-tight">
                        <span className="block text-[12px] font-semibold text-navy">{s.name}</span>
                        <span className="block text-[10px] text-navy/55">{s.day}</span>
                      </span>
                    </span>
                    <span className="tabular text-[12px] font-semibold text-forest">{rupees(s.amt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Drift>

      {/* Floating: SIP confirmation */}
      <Drift sx={sx} sy={sy} depth={26} delay={0.55} reduce={reduce} className="absolute -left-3 bottom-[6px] z-10 sm:-left-10 sm:bottom-[96px] lg:-left-16">
        <div className="flex items-center gap-2 rounded-[14px] bg-white p-2 pr-3 shadow-[0_24px_50px_-24px_rgb(10_30_60/0.55)] sm:gap-3 sm:rounded-[16px] sm:p-3.5 sm:pr-5">
          <span className="grid size-7 place-items-center rounded-full bg-moss text-forest sm:size-10">
            <CheckCircle weight="fill" className="size-4 sm:size-[22px]" />
          </span>
          <span className="leading-tight">
            <span className="block text-[11px] font-semibold text-navy sm:text-[13px]">{t.floatSip}</span>
            <span className="block text-[10px] text-navy/60 sm:text-[12px]">{t.floatSipSub}</span>
          </span>
        </div>
      </Drift>

      {/* Floating: growth bars (invested vs estimated) */}
      <Drift sx={sx} sy={sy} depth={34} delay={0.75} reduce={reduce} className="absolute bottom-[290px] -right-3 z-10 w-[132px] sm:bottom-[200px] sm:-right-6 sm:w-[230px] lg:-right-14">
        <div className="rounded-[14px] bg-white p-2.5 shadow-[0_24px_50px_-24px_rgb(10_30_60/0.55)] sm:rounded-[16px] sm:p-4">
          <p className="text-[10px] font-semibold text-navy sm:text-[12px]">{t.floatChart}</p>
          <div className="mt-2 flex h-12 items-end gap-1 sm:mt-3 sm:h-20 sm:gap-2">
            {series.map((d, i) => (
              <div key={d.year} className="relative flex h-full flex-1 items-end">
                <motion.div
                  className="w-full rounded-t-[5px] bg-forest"
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${(d.value / max) * 100}%` }}
                  transition={{ duration: 0.9, delay: 1 + i * 0.08, ease }}
                />
                <motion.div
                  className="absolute bottom-0 w-full rounded-t-[5px] bg-sky"
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${(d.invested / max) * 100}%` }}
                  transition={{ duration: 0.9, delay: 1 + i * 0.08, ease }}
                />
              </div>
            ))}
          </div>
          <div className="mt-3 hidden justify-between text-[11px] sm:flex">
            <span className="flex items-center gap-1.5 text-navy/70">
              <span className="size-2 rounded-full bg-sky" />
              {t.invested} {short(5000 * 12 * 15)}
            </span>
            <span className="flex items-center gap-1.5 text-navy/70">
              <span className="size-2 rounded-full bg-forest" />
              {t.value}
            </span>
          </div>
        </div>
      </Drift>
    </div>
  );
}
