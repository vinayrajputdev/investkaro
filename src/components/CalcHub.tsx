import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Bank, ChartLineUp, CheckCircle, FilePdf, Gift, Scales, Target, Translate, TrendUp } from "@phosphor-icons/react/dist/ssr";
import type { Locale } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import { Reveal } from "./motion";
import { SectionHead } from "./ui";

/*
  Home teaser for the calculators: the two detailed ones as large cards, the
  rest as smaller cards below. No calculator runs here:
  each card links to its own page (client request, Dec 2026).
*/
export default function CalcHub({ lang }: { lang: Locale }) {
  const p = calcPagesText[lang];
  const cards = [
    { key: "planner", t: p.planner, Icon: ChartLineUp, img: "/photos/hero-poster.webp", pos: "50% 60%", Preview: PlannerPreview },
    { key: "compare", t: p.compare, Icon: Scales, img: "/photos/cta-poster.webp", pos: "50% 45%", Preview: ComparePreview },
  ] as const;
  const more = [
    { key: "goal", t: p.goal, Icon: Target },
    { key: "inflation", t: p.inflation, Icon: TrendUp },
    { key: "fixed", t: p.fixed, Icon: Bank },
  ] as const;

  return (
    <section id="calculator" className="grain relative isolate scroll-mt-24 overflow-hidden bg-navy py-20 md:py-28">
      <div aria-hidden className="bg-grid-dark absolute inset-0 -z-10" />
      <div aria-hidden className="absolute -right-32 top-24 -z-10 size-[520px] rounded-full bg-sky/30 blur-[130px]" />
      <div aria-hidden className="absolute -left-32 bottom-0 -z-10 size-[480px] rounded-full bg-leaf/25 blur-[130px]" />

      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <SectionHead title={p.hub.title} sub={p.hub.sub} tone="dark" />

        <Reveal className="mt-8 flex flex-wrap justify-center gap-2.5">
          {[
            { I: Gift, l: p.hub.free },
            { I: FilePdf, l: p.hub.report },
            { I: Translate, l: p.hub.langs },
          ].map(({ I, l }) => (
            <span key={l} className="inline-flex h-9 items-center gap-2 rounded-full bg-white/10 px-4 text-[13.5px] font-medium text-white ring-1 ring-white/15">
              <I size={17} weight="duotone" className="text-leaf" />
              {l}
            </span>
          ))}
        </Reveal>

        <div className="mt-12 grid gap-6 md:mt-14 lg:grid-cols-2 lg:gap-8">
          {cards.map(({ key, t, Icon, img, pos, Preview }, i) => (
            <Reveal key={key} delay={i * 0.08} className="h-full">
              <Link
                href={`/${lang}/calculators/${t.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-white text-navy shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)] transition-transform duration-500 ease-out hover:-translate-y-1.5"
              >
                {/* Photo with a drawn preview of the report on top. */}
                <div className="relative h-[250px] overflow-hidden sm:h-[290px]">
                  <Image
                    src={img}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 600px, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    style={{ objectPosition: pos }}
                  />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/35 to-navy/10" />
                  <span className="bg-brand absolute left-5 top-5 grid size-14 place-items-center rounded-[16px] text-navy shadow-[0_14px_30px_-12px_rgb(75_211_79/0.8)]">
                    <Icon size={30} weight="duotone" />
                  </span>
                  <div aria-hidden className="absolute inset-x-5 bottom-5 sm:left-auto sm:w-[300px]">
                    <Preview a={p.hub.a} b={p.hub.b} chip={t.chips[0]} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6 md:p-8">
                  <h3 className="font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.02em] md:text-[2rem]">{t.name}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-navy/65">{t.line}</p>
                  <ul className="mt-5 grid gap-2.5">
                    {t.feats.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-[15.5px]">
                        <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-forest" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-7">
                  <span className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-navy px-6 text-[15px] font-semibold text-white transition-colors group-hover:bg-forest">
                    {t.cta}
                    <ArrowRight size={18} weight="bold" className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* The other calculators: smaller cards, same look. */}
        <div className="mt-6 grid gap-4 md:grid-cols-3 lg:mt-8 lg:gap-6">
          {more.map(({ key, t, Icon }, i) => (
            <Reveal key={key} delay={i * 0.06} className="h-full">
              <Link
                href={`/${lang}/calculators/${t.slug}`}
                className="group flex h-full flex-col rounded-[22px] bg-white/[0.07] p-6 text-white ring-1 ring-white/15 transition-[background-color,transform] duration-500 ease-out hover:-translate-y-1 hover:bg-white/[0.11]"
              >
                <span className="bg-brand grid size-12 place-items-center rounded-[14px] text-navy">
                  <Icon size={26} weight="duotone" />
                </span>
                <h3 className="font-display mt-5 text-[1.35rem] font-semibold leading-tight tracking-[-0.015em]">{t.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/70">{t.line}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-5 text-[15px] font-semibold text-leaf">
                  {t.cta}
                  <ArrowRight size={17} weight="bold" className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

type PreviewProps = { a: string; b: string; chip: string };

/** Growing bars, the shape of the planner's main chart. Decorative only. */
function PlannerPreview({ chip }: PreviewProps) {
  const bars = [14, 19, 25, 32, 40, 50, 61, 74, 88, 100];
  return (
    <div className="rounded-[16px] bg-white/95 p-4 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.6)] backdrop-blur">
      <div className="flex items-center justify-between">
        <span className="inline-flex h-6 items-center rounded-full bg-moss px-2.5 text-[11.5px] font-semibold text-forest">{chip}</span>
        <span className="flex gap-1">
          <span className="size-2 rounded-full bg-sky" />
          <span className="size-2 rounded-full bg-forest" />
        </span>
      </div>
      <div className="mt-3 flex h-20 items-end gap-1.5">
        {bars.map((h, i) => (
          <span key={i} className="relative flex-1 overflow-hidden rounded-t-[4px] bg-forest" style={{ height: `${h}%` }}>
            <span className="absolute inset-x-0 bottom-0 bg-sky" style={{ height: `${Math.min(100, (i + 1) * 9 * (100 / h))}%` }} />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Two options side by side, the shape of the comparison report. Decorative only. */
function ComparePreview({ a, b }: PreviewProps) {
  return (
    <div className="grid gap-2.5 rounded-[16px] bg-white/95 p-4 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.6)] backdrop-blur">
      {[
        { l: a, parts: ["38%", "24%", "18%"], c: ["bg-navy", "bg-navy/60", "bg-navy/30"] },
        { l: b, parts: ["30%", "30%", "20%"], c: ["bg-forest", "bg-forest/60", "bg-forest/30"] },
      ].map((r) => (
        <div key={r.l}>
          <div className="text-[11.5px] font-semibold text-navy/70">{r.l}</div>
          <div className="mt-1 flex h-3.5 gap-0.5 overflow-hidden rounded-full bg-wash">
            {r.parts.map((w, i) => (
              <div key={i} className={`h-full ${r.c[i]}`} style={{ width: w }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
