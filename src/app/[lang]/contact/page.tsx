import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CaretRight, MapPin, Phone, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { CONTACT, getDict, hasLocale } from "@/i18n";
import { contactText } from "@/i18n/contact";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Floaters from "@/components/Floaters";
import { EnquiryForm } from "@/components/CtaEnquiry";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = contactText[lang];
  return {
    title: `${c.title} | InvestKaro`,
    description: c.meta,
    alternates: { languages: { en: "/en/contact", hi: "/hi/contact", "x-default": "/en/contact" } },
  };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDict(lang);
  const c = contactText[lang];

  const cards = [
    { I: Phone, tone: "bg-leaf text-navy", title: c.call, main: CONTACT.phone, note: c.callNote, href: CONTACT.phoneHref },
    { I: WhatsappLogo, tone: "bg-[#25D366] text-white", title: c.wa, main: c.waOpen, note: c.waNote, href: `https://wa.me/${CONTACT.whatsapp}`, ext: true },
  ];

  // Google Business link awaited; a Maps search for the address until then.
  const fullAddress = "Cinema Road, Rampur Pratappur Factory, Pratappur, Uttar Pradesh 274703";
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
  const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress)}&z=15&hl=${lang}&output=embed`;

  return (
    <>
      <Header lang={lang} t={d.nav} />

      <section className="relative isolate overflow-hidden bg-navy text-white" aria-labelledby="contact-title">
        <div aria-hidden className="bg-grid-dark absolute inset-0 -z-10 opacity-70" />
        <div aria-hidden className="absolute -right-32 -top-40 -z-10 size-[520px] rounded-full bg-leaf/25 blur-[120px]" />
        <div aria-hidden className="absolute -bottom-48 left-[-10%] -z-10 size-[460px] rounded-full bg-sky/20 blur-[120px]" />
        <div className="mx-auto max-w-[1100px] px-5 pb-16 pt-28 text-center md:px-10 md:pb-20 md:pt-36">
          <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-1.5 text-sm text-white/60">
            <Link href={`/${lang}`} className="hover:text-white">
              {d.nav.home}
            </Link>
            <CaretRight size={12} weight="bold" />
            <span aria-current="page" className="text-white/90">
              {c.title}
            </span>
          </nav>
          <h1 id="contact-title" className="font-display mt-5 text-[2.4rem] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[3.4rem]">
            {c.title}
          </h1>
          <p className="mx-auto mt-3 max-w-[620px] text-[17px] text-white/70 md:text-[18.5px]">{c.sub}</p>
        </div>
      </section>

      <main id="talk" className="scroll-mt-24 bg-wash">
        <div className="mx-auto grid max-w-[1180px] gap-8 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-12">
          <div className="flex flex-col gap-4">
            {cards.map(({ I, tone, title, main, note, href, ext }) => {
              const inner = (
                <>
                  <span className={`grid size-14 shrink-0 place-items-center rounded-[16px] ${tone}`}>
                    <I size={28} weight="fill" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold uppercase tracking-wide text-navy/55">{title}</span>
                    <span className="font-display tabular mt-0.5 block text-[1.35rem] font-semibold leading-tight text-navy md:text-[1.55rem]">{main}</span>
                    <span className="mt-0.5 block text-[15px] text-navy/60">{note}</span>
                  </span>
                </>
              );
              const cls = "flex items-center gap-4 rounded-[24px] border border-line bg-white p-5 md:p-6";
              return href ? (
                <a
                  key={title}
                  href={href}
                  {...(ext ? { target: "_blank", rel: "noopener" } : {})}
                  className={`${cls} transition-[border-color,box-shadow] hover:border-forest/40 hover:shadow-[0_24px_50px_-34px_rgb(20_33_61/0.4)]`}
                >
                  {inner}
                </a>
              ) : (
                <div key={title} className={cls}>
                  {inner}
                </div>
              );
            })}

            <section aria-labelledby="office-title" className="flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-[24px] border border-line bg-white">
              <iframe
                title={c.mapTitle}
                src={mapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="min-h-[280px] w-full flex-1 border-0"
              />
              <div className="flex flex-wrap items-center gap-4 border-t border-line p-5 md:p-6">
                <span className="grid size-14 shrink-0 place-items-center rounded-[16px] bg-sky text-white">
                  <MapPin size={28} weight="fill" />
                </span>
                <address className="min-w-0 flex-1 not-italic">
                  <span id="office-title" className="block text-[13px] font-semibold uppercase tracking-wide text-navy/55">
                    {c.office}
                  </span>
                  <span className="mt-0.5 block text-[16.5px] font-semibold leading-snug text-navy">{c.address[0]}</span>
                  <span className="block text-[15px] text-navy/65">{c.address[1]}</span>
                </address>
                <a
                  href={mapsLink}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-semibold text-navy transition-colors hover:border-forest/40 hover:text-forest"
                >
                  {c.map}
                  <ArrowUpRight size={14} weight="bold" />
                </a>
              </div>
            </section>
          </div>

          <EnquiryForm lang={lang} t={d.cta} className="border border-line shadow-[0_40px_90px_-50px_rgb(20_33_61/0.55)]" />
        </div>
      </main>

      <Footer lang={lang} t={d.footer} nav={d.nav} />
      <Floaters lang={lang} wa={d.wa} cookie={d.cookie} />
    </>
  );
}
