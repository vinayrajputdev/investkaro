"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, BookOpenText, Clock, TrendUp } from "@phosphor-icons/react";
import type { Dict, Locale } from "@/i18n";
import { ParallaxImg, Reveal, ScrollY, Tilt } from "./motion";
import { SectionHead } from "./ui";

type Item = Dict["learn"]["items"][number];

// Brief A-05. A featured read plus two smaller ones, editorial style.
// Photos are openly licensed stand-ins (public/photos/CREDITS.json).
export default function LearnCards({ lang, t }: { lang: Locale; t: Dict["learn"] }) {
  const [lead, ...rest] = t.items;
  const href = `/${lang}#learn`;
  return (
    <section id="learn" className="relative isolate scroll-mt-24 overflow-hidden bg-wash py-20 md:py-28">
      <div aria-hidden className="bg-dots absolute inset-0 -z-10" />
      <div aria-hidden className="absolute -left-40 top-10 -z-10 size-[460px] rounded-full bg-leaf/20 blur-[120px]" />
      <div aria-hidden className="absolute -right-40 bottom-0 -z-10 size-[460px] rounded-full bg-amber/15 blur-[120px]" />
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead tag={t.tag} title={t.title} sub={t.sub} align="left" />
          <Reveal>
            <a
              href={href}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-navy px-6 text-[15px] font-semibold text-white transition-colors hover:bg-forest"
            >
              {t.all}
              <ArrowRight size={16} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
            </a>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
          <ScrollY speed={14} className="h-full">
            <Reveal className="h-full">
              <Tilt className="h-full" max={3}>
                <Featured it={lead} href={href} min={t.min} />
              </Tilt>
            </Reveal>
          </ScrollY>
          <div className="grid gap-5">
            {rest.map((it, i) => (
              <ScrollY key={it.key} speed={[26, 38][i]}>
                <Reveal delay={0.08 + i * 0.07}>
                  <Small it={it} href={href} min={t.min} />
                </Reveal>
              </ScrollY>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Featured({ it, href, min }: { it: Item; href: string; min: string }) {
  return (
    <a href={href} className="group relative block h-full min-h-[420px] overflow-hidden rounded-[28px] md:min-h-[520px]">
      <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
        <ParallaxImg src={it.img} alt={it.alt} className="absolute inset-0" amount={30} />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[rgb(14_24_46/0.92)] via-[rgb(14_24_46/0.35)] to-transparent" />
      <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-amber px-3 py-1.5 text-[13px] font-semibold text-navy">
        <BookOpenText size={15} weight="bold" />
        {it.cat}
      </span>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 md:p-8">
        <div>
          <span className="flex items-center gap-1.5 text-[13px] text-white/75">
            <Clock size={14} />
            {it.mins} {min}
          </span>
          <h3 className="font-display mt-2 max-w-[18ch] text-2xl font-semibold leading-snug text-white md:text-[2rem]">{it.title}</h3>
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-navy transition-transform duration-300 group-hover:rotate-45">
          <ArrowUpRight size={18} weight="bold" />
        </span>
      </div>
    </a>
  );
}

/** Drawn cover: a fall and a longer climb back. A shape, not data. */
function FallsCover() {
  const reduce = useReducedMotion();
  const d = "M0 120 L40 100 L70 108 L105 70 L130 82 L150 50 L175 128 L200 140 L230 110 L260 96 L290 60 L320 46 L350 20 L380 8";
  return (
    <div aria-hidden className="absolute inset-0 bg-navy">
      <div className="bg-grid-dark absolute inset-0 opacity-60" />
      <svg viewBox="0 0 380 160" preserveAspectRatio="none" className="absolute inset-x-0 bottom-6 h-[70%] w-full">
        <defs>
          <linearGradient id="falls-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#4bd34f" stopOpacity="0.35" />
            <stop offset="1" stopColor="#4bd34f" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${d} L380 160 L0 160 Z`} fill="url(#falls-fill)" />
        <motion.path
          d={d}
          fill="none"
          stroke="#4bd34f"
          strokeWidth="3"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-leaf text-navy">
        <TrendUp size={18} weight="bold" />
      </span>
    </div>
  );
}

function Small({ it, href, min }: { it: Item; href: string; min: string }) {
  return (
    <a
      href={href}
      className="group grid h-full overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_30px_60px_-45px_rgb(20_33_61/0.45)] transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_40px_80px_-40px_rgb(20_33_61/0.5)] sm:grid-cols-[0.9fr_1.1fr]"
    >
      <div className="relative m-2 min-h-[190px] overflow-hidden rounded-[22px]">
        {it.key === "falls" ? (
          <FallsCover />
        ) : (
          <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.06]">
            <ParallaxImg src={it.img} alt={it.alt} className="absolute inset-0" amount={20} />
          </div>
        )}
      </div>
      <div className="flex flex-col justify-between gap-4 p-5 md:p-6">
        <div>
          <span className="inline-flex rounded-full bg-moss px-3 py-1 text-[12px] font-semibold text-forest">{it.cat}</span>
          <h3 className="font-display mt-3 text-xl font-semibold leading-snug text-navy md:text-[1.35rem]">{it.title}</h3>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[13px] text-navy/60">
            <Clock size={14} />
            {it.mins} {min}
          </span>
          <span className="grid size-10 place-items-center rounded-full border border-line text-navy transition-[background-color,color,border-color,transform] duration-300 group-hover:rotate-45 group-hover:border-navy group-hover:bg-navy group-hover:text-white">
            <ArrowUpRight size={16} weight="bold" />
          </span>
        </div>
      </div>
    </a>
  );
}
