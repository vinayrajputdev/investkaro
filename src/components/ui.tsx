import type { ReactNode } from "react";
import { Reveal } from "./motion";

/*
  Shape rules for the whole page:
    section cards  rounded-[24px], 1px line border, white
    inner UI cards rounded-[14px]
    buttons, pills, chips: full pill
*/

export function Pill({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <span
      className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold ${
        tone === "dark" ? "bg-white/12 text-white ring-1 ring-white/20" : "bg-moss text-forest"
      }`}
    >
      {children}
    </span>
  );
}

export function SectionHead({
  title,
  sub,
  align = "center",
  tone = "light",
}: {
  /** Kept for callers; the eyebrow chip is no longer shown. */
  tag?: string;
  title: string;
  sub?: string;
  align?: "center" | "left";
  tone?: "light" | "dark";
}) {
  const center = align === "center";
  return (
    <Reveal className={center ? "mx-auto max-w-[880px] text-center" : "max-w-[680px]"}>
      <h2
        className={`font-display text-balance text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.025em] sm:text-[2.6rem] md:text-[3.25rem] ${
          tone === "dark" ? "text-white" : "text-navy"
        }`}
      >
        {title}
      </h2>
      {sub && <p className={`mt-5 text-[17px] leading-relaxed md:text-[19px] ${tone === "dark" ? "text-white/75" : "text-navy/65"}`}>{sub}</p>}
    </Reveal>
  );
}

/** White card with a visual on top (or bottom) and copy, as in the reference. */
export function Card({ children, className = "", tone = "light" }: { children: ReactNode; className?: string; tone?: "light" | "dark" }) {
  return (
    <div
      className={`group relative h-full overflow-hidden rounded-[24px] border transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 ${tone === "dark" ? "border-white/10 bg-white/[0.04] backdrop-blur-sm hover:border-white/25 hover:shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]" : "border-line bg-white hover:shadow-[0_30px_60px_-36px_rgb(20_33_61/0.35)]"} ${className}`}
    >
      {children}
    </div>
  );
}

/** Small floating UI surface used inside card visuals and the hero. */
export function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[14px] border border-line bg-white shadow-[0_14px_30px_-18px_rgb(20_33_61/0.35)] ${className}`}>
      {children}
    </div>
  );
}
