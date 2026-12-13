import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Binoculars, CheckCircle, Compass, Medal, Quotes, Trophy } from "@phosphor-icons/react/dist/ssr";
import { getDict, hasLocale } from "@/i18n";
import { siteText } from "@/i18n/site";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import TechPartners from "@/components/TechPartners";
import CtaEnquiry from "@/components/CtaEnquiry";
import Footer from "@/components/Footer";
import Floaters from "@/components/Floaters";
import { Reveal } from "@/components/motion";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const a = siteText[lang].about;
  return {
    title: `${a.title} | InvestKaro`,
    description: a.meta,
    alternates: { languages: { en: "/en/about", hi: "/hi/about", "x-default": "/en/about" } },
  };
}

/** Small dashed note on content InvestKaro has not confirmed yet. */
function Sample({ children }: { children: string }) {
  return <p className="mt-3 inline-flex rounded-full border border-dashed border-amber bg-amber/10 px-3.5 py-1 text-[12.5px] font-semibold text-navy/70">{children}</p>;
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDict(lang);
  const a = siteText[lang].about;

  return (
    <>
      <Header lang={lang} t={d.nav} />
      <PageHero crumbs={[{ label: d.nav.home, href: `/${lang}` }, { label: a.title }]} title={a.title}>
        <p className="mx-auto mt-5 flex max-w-[640px] items-start justify-center gap-3 text-[18px] italic leading-relaxed text-white/80 md:text-[21px]">
          <Quotes size={26} weight="fill" className="mt-0.5 shrink-0 text-leaf" />
          {a.tagline}
        </p>
      </PageHero>

      <main>
        {/* Story */}
        <section className="bg-white py-16 md:py-24">
          <div className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 md:px-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <Reveal>
              <span className="text-[13px] font-semibold uppercase tracking-wide text-forest">{a.storyTag}</span>
              <h2 className="font-display mt-2 text-balance text-[2rem] font-semibold leading-[1.12] tracking-[-0.025em] text-navy md:text-[2.7rem]">{a.storyTitle}</h2>
              <div className="mt-6 grid gap-4 text-[17px] leading-relaxed text-navy/70">
                {a.story.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <ul className="mt-7 flex flex-wrap gap-2.5">
                {a.values.map((v) => (
                  <li key={v} className="inline-flex h-10 items-center gap-2 rounded-full bg-moss px-4 text-[14.5px] font-semibold text-forest">
                    <CheckCircle size={18} weight="fill" />
                    {v}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1} className="relative">
              <div className="bg-brand relative grid aspect-[4/3.4] place-items-center overflow-hidden rounded-[28px]">
                <div aria-hidden className="absolute -right-20 -top-20 size-72 rounded-full bg-white/15 blur-2xl" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/logo-white.svg" alt="InvestKaro, Aage Badho" width={200} height={54} className="relative w-[62%]" />
              </div>
              <div className="absolute -bottom-6 left-6 rounded-[18px] border border-line bg-white px-5 py-4 shadow-[0_24px_50px_-30px_rgb(20_33_61/0.5)]">
                <div className="font-display text-[1.3rem] font-semibold text-navy">ARN-327920</div>
                <div className="text-[13.5px] text-navy/60">{d.footer.arnLine.split(",")[0]}</div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Vision and mission */}
        <section className="bg-wash py-16 md:py-24">
          <div className="mx-auto grid max-w-[1180px] gap-5 px-5 md:grid-cols-2 md:px-10">
            {[
              { I: Binoculars, t: a.visionTitle, b: a.vision, dark: true },
              { I: Compass, t: a.missionTitle, b: a.mission, dark: false },
            ].map(({ I, t, b, dark }) => (
              <Reveal key={t}>
                <div className={`h-full rounded-[24px] p-7 md:p-10 ${dark ? "bg-navy text-white" : "border border-line bg-white text-navy"}`}>
                  <span className={`grid size-14 place-items-center rounded-[16px] ${dark ? "bg-brand text-navy" : "bg-navy text-leaf"}`}>
                    <I size={30} weight="duotone" />
                  </span>
                  <h2 className="font-display mt-6 text-[1.8rem] font-semibold tracking-[-0.02em]">{t}</h2>
                  <p className={`mt-3 text-[18px] leading-relaxed ${dark ? "text-white/80" : "text-navy/70"}`}>{b}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Milestones (sample until InvestKaro confirms) */}
        <section className="bg-white py-16 md:py-24">
          <div className="mx-auto max-w-[1180px] px-5 md:px-10">
            <div className="text-center">
              <h2 className="font-display text-[2rem] font-semibold tracking-[-0.025em] text-navy md:text-[2.7rem]">{a.milestonesTitle}</h2>
              <Sample>{a.sample}</Sample>
            </div>
            <ol className="relative mt-12 grid gap-6 md:grid-cols-4 md:gap-5">
              <span aria-hidden className="bg-brand absolute left-0 right-0 top-[27px] hidden h-1 rounded-full md:block" />
              {a.milestones.map((m, i) => (
                <Reveal as="li" key={m.title} delay={i * 0.06} className="relative">
                  <span className="relative z-10 grid size-14 place-items-center rounded-full border-4 border-white bg-navy font-display text-[13px] font-semibold text-white shadow-[0_10px_24px_-12px_rgb(20_33_61/0.6)]">
                    {m.year}
                  </span>
                  <h3 className="font-display mt-4 text-[1.25rem] font-semibold text-navy">{m.title}</h3>
                  <p className="mt-1.5 text-[15.5px] leading-relaxed text-navy/65">{m.line}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* Founder */}
        <section className="grain relative isolate overflow-hidden bg-navy py-16 text-white md:py-24">
          <div aria-hidden className="bg-grid-dark absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -left-32 bottom-0 -z-10 size-[480px] rounded-full bg-leaf/20 blur-[130px]" />
          <div className="mx-auto grid max-w-[1180px] items-start gap-10 px-5 md:px-10 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-16">
            <Reveal>
              {/* PLACEHOLDER: replace with Ashutosh Singh's photo when InvestKaro shares it. */}
              <div className="bg-brand relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[28px]">
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy/40 to-transparent" />
                <span className="font-display text-[7rem] font-semibold tracking-[-0.04em] text-white/95">AS</span>
                <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-4 py-1.5 text-[13px] font-semibold text-navy">{a.photoSoon}</span>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <span className="text-[13px] font-semibold uppercase tracking-wide text-leaf">{a.founderTag}</span>
              <h2 className="font-display mt-2 text-[2.4rem] font-semibold leading-tight tracking-[-0.03em] md:text-[3.2rem]">{a.founderName}</h2>
              <p className="mt-2 text-[16.5px] text-white/70">{a.founderRole}</p>
              <p className="mt-4 inline-flex rounded-full bg-white/10 px-4 py-2 text-[15px] font-semibold text-white ring-1 ring-white/15">{a.founderSpecial}</p>
              <p className="mt-6 max-w-[62ch] text-[17.5px] leading-relaxed text-white/80">{a.founderBio}</p>

              <h3 className="font-display mt-10 text-[1.35rem] font-semibold">{a.expertiseTitle}</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {a.expertise.map((x) => (
                  <li key={x} className="flex items-start gap-2.5 rounded-[16px] bg-white/[0.06] p-4 text-[15.5px] ring-1 ring-white/10">
                    <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-leaf" />
                    {x}
                  </li>
                ))}
              </ul>

              <h3 className="font-display mt-10 text-[1.35rem] font-semibold">{a.awardsTitle}</h3>
              <p className="mt-2 inline-flex rounded-full border border-dashed border-amber/80 px-3.5 py-1 text-[12.5px] font-semibold text-amber">{a.sample}</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                {a.awards.map((w, i) => {
                  const I = i === 0 ? Trophy : Medal;
                  return (
                    <li key={w.title} className="rounded-[18px] bg-white p-5 text-navy">
                      <I size={30} weight="duotone" className="text-amber" />
                      <div className="mt-3 text-[16px] font-semibold leading-snug">{w.title}</div>
                      <div className="mt-1 text-[13.5px] text-navy/60">{w.by}</div>
                      <div className="mt-2 text-[13px] font-semibold text-forest">{w.year}</div>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </div>
        </section>

        <TechPartners lang={lang} />
      </main>

      <CtaEnquiry lang={lang} t={d.cta} />
      <Footer lang={lang} t={d.footer} nav={d.nav} />
      <Floaters lang={lang} wa={d.wa} cookie={d.cookie} />
    </>
  );
}
