"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowsClockwise, ChatsCircle, FileText, Target, type Icon } from "@phosphor-icons/react";
import type { Dict, Locale } from "@/i18n";
import { Magnetic, Reveal, useWide } from "./motion";

type Look = { Icon: Icon; bg: string; ink: string };
const looks: Look[] = [
  { Icon: ChatsCircle, bg: "#e6f8e7", ink: "#0f7a52" },
  { Icon: Target, bg: "#e7f1fc", ink: "#2c6fb8" },
  { Icon: FileText, bg: "#fdf1da", ink: "#a76a00" },
  { Icon: ArrowsClockwise, bg: "#e6f8e7", ink: "#0f7a52" },
];

// Brief C-03. On wide screens the section pins and the four steps travel
// sideways along a path as the page scrolls, ending on a call to talk.
// On phones (and with reduced motion) it is a plain vertical list.
export default function Workflow({ lang, t, talk }: { lang: Locale; t: Dict["how"]; talk: string }) {
  const wide = useWide();
  const reduce = !!useReducedMotion();
  const pinned = wide && !reduce;
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const x = useTransform(p, [0.04, 0.96], [0, -dist]);
  const draw = useTransform(p, [0.04, 0.96], [0.04, 1]);
  const n = t.steps.length;
  const [active, setActive] = useState(0);
  useMotionValueEvent(p, "change", (v) => {
    const k = Math.min(1, Math.max(0, (v - 0.04) / 0.92));
    setActive(Math.round(k * n)); // n steps + the closing card
  });

  useEffect(() => {
    if (!pinned || !track.current) return;
    const el = track.current;
    const measure = () => setDist(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    const k = 0.04 + (i / n) * 0.92;
    window.scrollTo({ top: el.offsetTop + span * k + 2, behavior: "smooth" });
  };

  const head = (
    <div className="mx-auto grid w-full max-w-[1240px] gap-6 px-6 md:px-10 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
      <h2 className="font-display max-w-[16ch] text-balance text-[2.1rem] font-semibold leading-[1.1] tracking-[-0.025em] sm:text-[2.6rem] md:text-[3.25rem]">
        {t.title}
      </h2>
      <div>
        <p className="max-w-[46ch] text-[17px] leading-relaxed text-white/70 md:text-[19px]">{t.text}</p>
        {pinned && (
          <div className="mt-6 flex items-center gap-5">
            <span className="font-display tabular w-[2.4ch] text-4xl font-semibold text-leaf">
              {String(Math.min(active, n - 1) + 1).padStart(2, "0")}
            </span>
            <div className="flex flex-1 gap-1.5">
              {t.steps.map((s, i) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={`${i + 1}. ${s.name}`}
                  className="group/d relative h-8 flex-1 cursor-pointer"
                >
                  <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/15 transition-[height] group-hover/d:h-1.5">
                    <span
                      className="block h-full origin-left rounded-full bg-leaf transition-transform duration-500"
                      style={{ transform: `scaleX(${active > i ? 1 : active === i ? 0.5 : 0})` }}
                    />
                  </span>
                </button>
              ))}
            </div>
            <span className="text-[13px] text-white/50">{t.scroll}</span>
          </div>
        )}
      </div>
    </div>
  );

  if (!pinned) {
    return (
      <section ref={ref} id="how" className="grain relative isolate scroll-mt-24 overflow-hidden bg-navy py-20 text-white md:py-28">
        <Reveal>{head}</Reveal>
        <ol className="mx-auto mt-12 grid max-w-[1240px] gap-5 px-6 md:grid-cols-2 md:px-10">
          {t.steps.map((s, i) => (
            <Reveal key={s.name} as="li" delay={reduce ? 0 : (i % 2) * 0.06}>
              <StepCard s={s} look={looks[i]} on />
            </Reveal>
          ))}
          <Reveal as="li" className="md:col-span-2">
            <EndCard lang={lang} t={t} talk={talk} />
          </Reveal>
        </ol>
      </section>
    );
  }

  return (
    <section ref={ref} id="how" className="relative h-[420vh] scroll-mt-24 bg-navy text-white">
      <div
        className="grain sticky top-0 flex h-dvh flex-col justify-center gap-10 overflow-hidden xl:gap-12"
      >
        {head}

        <motion.div ref={track} style={{ x }} className="relative flex w-max items-stretch gap-6 pl-[max(24px,calc((100vw-1240px)/2+40px))] pr-[12vw]">
          <Wave draw={draw} />
          {t.steps.map((s, i) => (
            <div key={s.name} className="relative w-[440px] shrink-0 xl:w-[480px]">
              <StepCard s={s} look={looks[i]} on={active >= i} focus={active === i} />
            </div>
          ))}
          <div className="relative w-[440px] shrink-0 xl:w-[480px]">
            <EndCard lang={lang} t={t} talk={talk} focus={active >= n} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/** A soft wave behind the cards, drawn as the journey moves. */
function Wave({ draw }: { draw: MotionValue<number> }) {
  let d = "M0 60";
  for (let k = 0; k < 10; k++) d += ` Q ${k * 100 + 50} ${k % 2 ? 110 : 10} ${k * 100 + 100} 60`;
  return (
    <svg
      aria-hidden
      viewBox="0 0 1000 120"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 top-1/2 h-[180px] w-full -translate-y-1/2"
    >
      <path d={d} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <motion.path
        d={d}
        fill="none"
        stroke="url(#wave)"
        strokeWidth="3"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        style={{ pathLength: draw }}
      />
      <defs>
        <linearGradient id="wave" x1="0" x2="1">
          <stop offset="0" stopColor="#4bd34f" />
          <stop offset="0.5" stopColor="#4f98e5" />
          <stop offset="1" stopColor="#f4a81d" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** A plain white step card: icon, name, one line. */
function StepCard({ s, look, on, focus }: { s: { name: string; line: string }; look: Look; on: boolean; focus?: boolean }) {
  return (
    <motion.div
      animate={{ scale: focus ? 1 : 0.94, y: on ? 0 : 12 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`flex h-full flex-col rounded-[28px] bg-white p-7 md:min-h-[300px] md:p-8 text-navy shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)] ring-4 transition-[box-shadow] duration-500 ${
        focus ? "ring-leaf" : "ring-transparent"
      }`}
    >
      <span className="grid h-[120px] w-full place-items-center rounded-[24px] md:h-[160px] md:w-[280px] md:rounded-[28px]" style={{ background: look.bg, color: look.ink }}>
        <look.Icon weight="duotone" className="size-16 md:size-24" />
      </span>
      <div className="mt-auto pt-6 md:pt-10">
        <h3 className="font-display text-[1.6rem] font-semibold leading-tight md:text-[1.8rem]">{s.name}</h3>
        <p className="mt-2 max-w-[36ch] text-[16px] leading-relaxed text-navy/65">{s.line}</p>
      </div>
    </motion.div>
  );
}

function EndCard({ lang, t, talk, focus = true }: { lang: Locale; t: Dict["how"]; talk: string; focus?: boolean }) {
  return (
    <motion.div
      animate={{ opacity: focus ? 1 : 0.4, scale: focus ? 1 : 0.95 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-[32px] bg-leaf p-8 text-navy"
    >
      <div>
        <h3 className="font-display max-w-[14ch] text-[2rem] font-semibold leading-[1.1] md:text-[2.4rem]">{t.endTitle}</h3>
        <p className="mt-3 max-w-[34ch] text-[17px] leading-relaxed text-navy/75">{t.endText}</p>
      </div>
      <Magnetic className="mt-8 inline-flex w-fit" strength={0.35}>
        <a
          href={`/${lang}#talk`}
          className="group inline-flex h-14 items-center gap-3 rounded-full bg-navy pl-7 pr-2 text-[16px] font-semibold text-white transition-transform active:scale-[0.97]"
        >
          {talk}
          <span className="grid size-10 place-items-center rounded-full bg-leaf text-navy transition-transform duration-300 group-hover:rotate-[-45deg]">
            <ArrowRight size={18} weight="bold" />
          </span>
        </a>
      </Magnetic>
    </motion.div>
  );
}
