import type { ReactNode } from "react";
import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";

/** Navy banner at the top of inner pages: breadcrumb, title, one line. */
export default function PageHero({
  crumbs,
  title,
  sub,
  icon,
  children,
}: {
  crumbs: { label: string; href?: string }[];
  title: string;
  sub?: string;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white" aria-labelledby="page-title">
      <div aria-hidden className="bg-grid-dark absolute inset-0 -z-10 opacity-70" />
      <div aria-hidden className="absolute -right-32 -top-40 -z-10 size-[520px] rounded-full bg-leaf/25 blur-[120px]" />
      <div aria-hidden className="absolute -bottom-48 left-[-10%] -z-10 size-[460px] rounded-full bg-sky/20 blur-[120px]" />
      <div className="mx-auto max-w-[1100px] px-5 pb-16 pt-28 text-center md:px-10 md:pb-20 md:pt-36">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-white/60">
          {crumbs.map((c, i) => (
            <span key={c.label} className="inline-flex items-center gap-1.5">
              {i > 0 && <CaretRight size={12} weight="bold" />}
              {c.href ? (
                <Link href={c.href} className="hover:text-white">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-white/90">
                  {c.label}
                </span>
              )}
            </span>
          ))}
        </nav>
        {icon && (
          <span className="bg-brand mx-auto mt-7 grid size-16 place-items-center rounded-[18px] text-navy shadow-[0_18px_40px_-18px_rgb(75_211_79/0.8)]">
            {icon}
          </span>
        )}
        <h1 id="page-title" className="font-display mx-auto mt-5 max-w-[820px] text-balance text-[2.4rem] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[3.4rem]">
          {title}
        </h1>
        {sub && <p className="mx-auto mt-4 max-w-[680px] text-[17px] leading-relaxed text-white/70 md:text-[18.5px]">{sub}</p>}
        {children}
      </div>
    </section>
  );
}
