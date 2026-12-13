import Link from "next/link";
import { ArrowRight, CheckCircle, Quotes } from "@phosphor-icons/react/dist/ssr";
import type { Locale } from "@/i18n";
import { siteText } from "@/i18n/site";
import { Reveal } from "./motion";

/** Home page: a short introduction to the founder, linking to the full story. */
export default function FounderTeaser({ lang }: { lang: Locale }) {
  const a = siteText[lang].about;
  return (
    <section id="founder" className="bg-white py-20 md:py-28" aria-labelledby="founder-teaser-title">
      <div className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 md:grid-cols-[minmax(0,380px)_1fr] md:px-10 lg:gap-16">
        <Reveal className="relative mx-auto w-full max-w-[380px]">
          <div className="bg-brand absolute -inset-3 -z-0 rotate-[-3deg] rounded-[32px] opacity-90" aria-hidden />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-navy">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/team/ashutosh-singh-office.webp" alt={a.photoAlt} width={960} height={1200} loading="lazy" className="size-full object-cover object-[50%_20%]" />
          </div>
          <div className="absolute -bottom-5 -right-2 rounded-[18px] bg-navy px-5 py-3.5 text-white shadow-[0_24px_50px_-24px_rgb(20_33_61/0.7)] md:-right-6">
            <div className="font-display text-[1.9rem] font-semibold leading-none text-leaf">{a.statNum}</div>
            <div className="mt-1 max-w-[17ch] text-[12.5px] leading-snug text-white/75">{a.statLabel}</div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <span className="text-[13px] font-semibold uppercase tracking-wide text-forest">{a.founderTag}</span>
          <h2 id="founder-teaser-title" className="font-display mt-2 text-[2.2rem] font-semibold leading-tight tracking-[-0.03em] text-navy md:text-[3rem]">
            {a.founderName}
          </h2>
          <p className="mt-2 max-w-[46ch] text-[18px] font-medium italic leading-snug text-forest md:text-[20px]">{a.founderHeadline}</p>
          <ul className="mt-6 grid gap-2.5">
            {a.creds.map((c) => (
              <li key={c} className="flex items-center gap-2.5 text-[16px] font-semibold text-navy">
                <CheckCircle size={20} weight="fill" className="shrink-0 text-forest" />
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-6 flex max-w-[56ch] items-start gap-3 rounded-[18px] bg-wash p-4 text-[16px] leading-relaxed text-navy/75">
            <Quotes size={22} weight="fill" className="mt-0.5 shrink-0 text-leaf" />
            {a.quoteLine}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={`/${lang}/about`}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            >
              {a.readMore}
              <ArrowRight size={16} weight="bold" />
            </Link>
            <Link
              href={`/${lang}/calculators/mf-vs-traditional`}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 text-[15px] font-semibold text-navy transition-colors hover:border-forest/40 hover:text-forest"
            >
              {a.ctaCompare}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
