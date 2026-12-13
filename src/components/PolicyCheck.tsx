import Link from "next/link";
import { ArrowRight, Calculator, ChartLineUp, HandHeart, Percent, Scales, WarningCircle } from "@phosphor-icons/react/dist/ssr";
import type { Locale } from "@/i18n";
import { siteText } from "@/i18n/site";
import { Reveal } from "./motion";

const ICONS = [Percent, Scales, ChartLineUp, Calculator, HandHeart];

/** "Is LIC or a traditional plan right for you?" in Ashutosh Singh's words (client copy, 13 Dec). */
export default function PolicyCheck({ lang }: { lang: Locale }) {
  const a = siteText[lang].about;
  return (
    <section id="policy-check" className="bg-white py-16 md:py-24" aria-labelledby="policy-check-title">
      <div className="mx-auto max-w-[1180px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <span className="text-[13px] font-semibold uppercase tracking-wide text-forest">{a.licTag}</span>
            <h2 id="policy-check-title" className="font-display mt-2 text-balance text-[2rem] font-semibold leading-[1.12] tracking-[-0.025em] text-navy md:text-[2.5rem]">
              {a.licTitle}
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-navy/70">{a.licIntro}</p>
            <p className="mt-6 flex items-start gap-3 rounded-[18px] border border-amber/60 bg-amber/10 p-4 text-[15.5px] font-medium leading-relaxed text-navy">
              <WarningCircle size={24} weight="fill" className="mt-0.5 shrink-0 text-amber" />
              {a.licWarn}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/${lang}/calculators/mf-vs-traditional`}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                {a.ctaCompare}
                <ArrowRight size={16} weight="bold" />
              </Link>
              <Link
                href={`/${lang}/contact`}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 text-[15px] font-semibold text-navy transition-colors hover:border-forest/40 hover:text-forest"
              >
                {a.ctaTalk}
              </Link>
            </div>
          </Reveal>

          <ol className="grid gap-3">
            {a.licPoints.map((p, i) => {
              const I = ICONS[i % ICONS.length];
              return (
                <Reveal as="li" key={p.t} delay={i * 0.05} className="flex items-start gap-4 rounded-[20px] border border-line bg-wash/60 p-5 md:p-6">
                  <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-navy text-leaf">
                    <I size={24} weight="duotone" />
                  </span>
                  <span>
                    <span className="font-display block text-[1.15rem] font-semibold text-navy">{p.t}</span>
                    <span className="mt-1 block text-[15.5px] leading-relaxed text-navy/70">{p.b}</span>
                  </span>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
