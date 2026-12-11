import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CaretRight,
  ChartLineUp,
  Scales,
} from "@phosphor-icons/react/dist/ssr";
import type { Locale } from "@/i18n";
import { getDict } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import { commonText } from "@/i18n/calc-common";
import Header from "@/components/Header";
import CtaEnquiry from "@/components/CtaEnquiry";
import Footer from "@/components/Footer";
import Floaters from "@/components/Floaters";

type Which = "planner" | "compare";

/** Page frame shared by both detailed calculators. */
export default function CalcShell({
  lang,
  which,
  page,
  children,
}: {
  lang: Locale;
  which: Which;
  page: "form" | "results";
  children: ReactNode;
}) {
  const d = getDict(lang);
  const form = page === "form";
  const c = commonText[lang];
  const p = calcPagesText[lang];
  const t = p[which];
  const otherKey: Which = which === "planner" ? "compare" : "planner";
  const other = p[otherKey];
  const Icon = which === "planner" ? ChartLineUp : Scales;
  const OtherIcon = otherKey === "planner" ? ChartLineUp : Scales;

  return (
    <>
      <Header lang={lang} t={d.nav} />

      <section
        className="no-print relative isolate overflow-hidden bg-navy text-white"
        aria-labelledby="calc-title"
      >
        <div
          aria-hidden
          className="bg-grid-dark absolute inset-0 -z-10 opacity-70"
        />
        <div
          aria-hidden
          className="absolute -right-32 -top-40 -z-10 size-[520px] rounded-full bg-leaf/25 blur-[120px]"
        />
        <div
          aria-hidden
          className="absolute -bottom-48 left-[-10%] -z-10 size-[460px] rounded-full bg-sky/20 blur-[120px]"
        />

        <div
          className={`mx-auto max-w-[1100px] px-5 pt-28 text-center md:px-10 md:pt-36 ${form ? "pb-32 md:pb-40" : "pb-12 md:pb-14"}`}
        >
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-white/60"
          >
            <Link href={`/${lang}`} className="hover:text-white">
              {p.home}
            </Link>
            <CaretRight size={12} weight="bold" />
            <Link href={`/${lang}#calculator`} className="hover:text-white">
              {p.menuTitle}
            </Link>
            <CaretRight size={12} weight="bold" />
            {form ? (
              <span aria-current="page" className="text-white/90">
                {t.name}
              </span>
            ) : (
              <>
                <Link
                  href={`/${lang}/calculators/${t.slug}`}
                  className="hover:text-white"
                >
                  {t.name}
                </Link>
                <CaretRight size={12} weight="bold" />
                <span aria-current="page" className="text-white/90">
                  {c.resultsTitle}
                </span>
              </>
            )}
          </nav>
          <span className="bg-brand mx-auto mt-7 grid size-16 place-items-center rounded-[18px] text-navy shadow-[0_18px_40px_-18px_rgb(75_211_79/0.8)]">
            <Icon size={34} weight="duotone" />
          </span>
          <h1
            id="calc-title"
            className="font-display mx-auto mt-5 max-w-[800px] text-balance text-[2.3rem] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[3.4rem]"
          >
            {form ? t.title : c.resultsTitle}
          </h1>
          <p className="mx-auto mt-3 max-w-[620px] text-[17px] text-white/70 md:text-[18.5px]">
            {form ? t.line : t.title}
          </p>
        </div>
      </section>

      <main
        className={`calc-wrap mx-auto max-w-[1320px] px-5 md:px-10 ${form ? "pb-20 md:pb-28" : "py-12 md:py-16"}`}
      >
        {children}
      </main>

      {!form && (
        <>
          <div className="no-print mx-auto max-w-[1320px] px-5 pb-16 md:px-10 md:pb-24">
            <Link
              href={`/${lang}/calculators/${other.slug}`}
              className="group flex flex-col gap-5 rounded-[24px] border border-line bg-wash p-6 transition-[border-color,box-shadow] hover:border-forest/40 hover:shadow-[0_30px_60px_-36px_rgb(20_33_61/0.35)] sm:flex-row sm:items-center md:p-8"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-[16px] bg-navy text-leaf">
                <OtherIcon size={30} weight="duotone" />
              </span>
              <span className="flex-1">
                <span className="block text-[13px] font-semibold uppercase tracking-wide text-forest">
                  {p.hub.free} · {p.hub.report}
                </span>
                <span className="font-display mt-1 block text-[1.5rem] font-semibold text-navy">
                  {other.name}
                </span>
                <span className="mt-1 block text-[15.5px] text-navy/65">
                  {other.line}
                </span>
              </span>
              <span className="inline-flex h-12 items-center gap-2 self-start rounded-full bg-navy px-6 text-[15px] font-semibold text-white sm:self-center">
                {other.cta}
                <ArrowRight
                  size={18}
                  weight="bold"
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>
          </div>

          <div className="no-print">
            <CtaEnquiry lang={lang} t={d.cta} />
          </div>
        </>
      )}
      <Footer lang={lang} t={d.footer} nav={d.nav} />
      <div className="no-print">
        <Floaters lang={lang} wa={d.wa} cookie={d.cookie} />
      </div>
    </>
  );
}
