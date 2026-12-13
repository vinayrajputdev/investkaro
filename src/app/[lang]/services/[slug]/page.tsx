import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Calculator, CheckCircle, Coins, ListMagnifyingGlass, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { getDict, hasLocale, locales } from "@/i18n";
import { siteText } from "@/i18n/site";
import Header from "@/components/Header";
import PageHero from "@/components/PageHero";
import TechPartners from "@/components/TechPartners";
import PolicyCheck from "@/components/PolicyCheck";
import CtaEnquiry from "@/components/CtaEnquiry";
import Footer from "@/components/Footer";
import Floaters from "@/components/Floaters";

const ICONS = { funds: Coins, shield: ShieldCheck, review: ListMagnifyingGlass } as const;
// Which enquiry-form interest each card pre-selects (keys from cta.interests).
const INTEREST: Record<string, string> = { sip: "sip", swp: "swp", stp: "sip", sif: "other", health: "insurance", term: "insurance", policy: "policy", review: "review" };

export function generateStaticParams() {
  return locales.flatMap((lang) => siteText[lang].services.list.map((s) => ({ lang, slug: s.slug })));
}

const find = (lang: "en" | "hi", slug: string) => siteText[lang].services.list.find((s) => s.slug === slug);

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const s = find(lang, slug);
  if (!s) return {};
  return {
    title: `${s.title} | InvestKaro`,
    description: s.sub,
    alternates: { languages: { en: `/en/services/${slug}`, hi: `/hi/services/${slug}`, "x-default": `/en/services/${slug}` } },
  };
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const s = find(lang, slug);
  if (!s) notFound();
  const d = getDict(lang);
  const sv = siteText[lang].services;
  const Icon = ICONS[s.icon];
  const others = sv.list.filter((o) => o.slug !== slug);

  return (
    <>
      <Header lang={lang} t={d.nav} />
      <PageHero
        crumbs={[{ label: d.nav.home, href: `/${lang}` }, { label: sv.menu, href: `/${lang}#services` }, { label: s.name }]}
        title={s.title}
        sub={s.sub}
        icon={<Icon size={34} weight="duotone" />}
      />

      <main className="bg-wash">
        <div className="mx-auto max-w-[1180px] px-5 py-14 md:px-10 md:py-20">
          <h2 className="font-display text-[1.7rem] font-semibold tracking-[-0.02em] text-navy md:text-[2.2rem]">{sv.included}</h2>
          <div className={`mt-8 grid gap-5 ${s.items.length > 2 ? "md:grid-cols-2" : "md:grid-cols-2"}`}>
            {s.items.map((it) => (
              <article key={it.key} className="flex flex-col rounded-[24px] border border-line bg-white p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="font-display text-[1.9rem] font-semibold tracking-[-0.02em] text-navy">{it.name}</span>
                  {it.tag && <span className="rounded-full bg-amber px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-navy">{it.tag}</span>}
                </div>
                <p className="mt-2 text-[16.5px] leading-relaxed text-navy/70">{it.line}</p>
                <ul className="mt-5 grid gap-2.5">
                  {it.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-[15.5px] text-navy">
                      <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-forest" />
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-7">
                  <a
                    href="#talk"
                    data-interest={INTEREST[it.key]}
                    data-context={`${s.title}: ${it.name}`}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-navy px-6 text-[15px] font-semibold text-white transition-colors hover:bg-forest"
                  >
                    {sv.enquire}
                    <ArrowRight size={18} weight="bold" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {s.calc && (
            <Link
              href={`/${lang}${s.calc.href}`}
              className="group mt-8 flex flex-col gap-4 rounded-[24px] bg-navy p-6 text-white sm:flex-row sm:items-center md:p-8"
            >
              <span className="bg-brand grid size-14 shrink-0 place-items-center rounded-[16px] text-navy">
                <Calculator size={30} weight="duotone" />
              </span>
              <span className="flex-1">
                <span className="block text-[13px] font-semibold uppercase tracking-wide text-leaf">{sv.calcLink}</span>
                <span className="font-display mt-1 block text-[1.35rem] font-semibold">{s.calc.label}</span>
              </span>
              <ArrowUpRight size={26} weight="bold" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          )}

          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {others.map((o) => {
              const OI = ICONS[o.icon];
              return (
                <Link
                  key={o.slug}
                  href={`/${lang}/services/${o.slug}`}
                  className="group flex items-center gap-4 rounded-[24px] border border-line bg-white p-5 transition-[border-color,box-shadow] hover:border-forest/40 hover:shadow-[0_24px_50px_-34px_rgb(20_33_61/0.4)]"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-navy text-leaf">
                    <OI size={26} weight="duotone" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[17px] font-semibold text-navy">{o.name}</span>
                    <span className="block text-[14px] text-navy/60">{o.menuLine}</span>
                  </span>
                  <ArrowRight size={20} weight="bold" className="text-navy/50 transition-transform group-hover:translate-x-1" />
                </Link>
              );
            })}
          </div>
        </div>
        {s.slug === "portfolio-review" && <PolicyCheck lang={lang} />}
        <TechPartners lang={lang} />
      </main>

      <CtaEnquiry lang={lang} t={d.cta} />
      <Footer lang={lang} t={d.footer} nav={d.nav} />
      <Floaters lang={lang} wa={d.wa} cookie={d.cookie} />
    </>
  );
}
