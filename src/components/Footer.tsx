import {
  ArrowUpRight,
  FacebookLogo,
  InstagramLogo,
  MapPin,
  Phone,
  WhatsappLogo,
  YoutubeLogo,
} from "@phosphor-icons/react/dist/ssr";
import type { Dict, Locale } from "@/i18n";
import { SOCIAL } from "@/i18n/site";
import { CONTACT, getDict } from "@/i18n";
import { contactText } from "@/i18n/contact";

const photoCredits = [
  { by: "BSEINDIA", lic: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:BSE_building_at_Dalal_Street.JPG" },
  { by: "Bernard Gagnon", lic: "CC BY-SA 3.0", href: "https://commons.wikimedia.org/wiki/File:Vegetable_market,_Ahmedabad.jpg" },
  { by: "Aubrey Odom", lic: "Unsplash", href: "https://unsplash.com/photos/mrSuM73pmsw" },
  { by: "Nilanka Kariyawasam", lic: "Unsplash", href: "https://unsplash.com/photos/AKk37Avu6o8" },
];

// Brief BR-02 / R-01 / R-02: navy band with ARN, the disclaimer in both
// languages, contact, legal and regulator links.
export default function Footer({ lang, t, nav }: { lang: Locale; t: Dict["footer"]; nav: Dict["nav"] }) {
  const other = getDict(lang === "en" ? "hi" : "en").footer;
  const L = t.links;
  const p = `/${lang}`;
  const cols = [
    {
      title: t.explore,
      links: [
        { label: nav.learn, href: `${p}#learn` },
        { label: nav.calculators, href: `${p}#calculator` },
        { label: nav.services, href: `${p}#services` },
        { label: nav.about, href: `${p}/about` },
        { label: nav.contact, href: `${p}/contact` },
      ],
    },
    {
      title: t.legal,
      links: [
        { label: L.disclaimer, href: `${p}#disclaimer` },
        { label: L.privacy, href: `${p}#privacy` },
        { label: L.terms, href: `${p}#terms` },
      ],
    },
    {
      title: t.investor,
      links: [
        // Official websites (client feedback 13 Dec).
        { label: L.amfi, href: "https://www.amfiindia.com/" },
        { label: L.scores, href: "https://scores.sebi.gov.in/" },
      ],
    },
  ];

  return (
    <footer className="grain relative isolate overflow-hidden bg-navy text-white">
      <div aria-hidden className="absolute -right-40 -top-40 -z-10 size-[520px] rounded-full bg-sky/15 blur-[130px]" />
      <div>
        <div className="mx-auto max-w-[1240px] px-6 pb-8 pt-16 md:px-10 md:pt-20">
          <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr_1.2fr]">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-white.svg" alt="InvestKaro, Aage Badho" width={200} height={54} className="h-12 w-auto" />
              <p className="mt-5 max-w-[32ch] text-[15px] leading-relaxed text-white/65">{t.about}</p>
              <div className="mt-6 flex gap-2">
                {[
                  { I: YoutubeLogo, l: "YouTube", h: SOCIAL.youtube },
                  { I: InstagramLogo, l: "Instagram", h: SOCIAL.instagram },
                  { I: FacebookLogo, l: "Facebook", h: SOCIAL.facebook },
                ].map(({ I, l, h }) => (
                  <a
                    key={l}
                    href={h}
                    target="_blank"
                    rel="noopener"
                    aria-label={l}
                    className="grid size-11 place-items-center rounded-full bg-white/[0.08] text-white transition-[background-color,color,transform] hover:-translate-y-0.5 hover:bg-leaf hover:text-navy"
                  >
                    <I size={19} weight="fill" />
                  </a>
                ))}
              </div>
              {/* AMFI's investor campaign, linked to its official website (client feedback 13 Dec). */}
              <a
                href="https://www.mutualfundssahihai.com/"
                target="_blank"
                rel="noopener"
                aria-label="Mutual Funds Sahi Hai"
                className="mt-6 inline-flex rounded-[14px] bg-white px-4 py-3 transition-transform hover:-translate-y-0.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logos/mfsh.webp" alt="Mutual Funds Sahi Hai" width={686} height={62} loading="lazy" className="h-5 w-auto" />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
              {cols.map((c) => (
                <div key={c.title}>
                  <h3 className="text-sm font-semibold text-white/45">{c.title}</h3>
                  <ul className="mt-4 grid gap-3">
                    {c.links.map((l) => {
                      const ext = l.href.startsWith("http");
                      return (
                        <li key={l.label}>
                          <a
                            href={l.href}
                            {...(ext ? { target: "_blank", rel: "noopener" } : {})}
                            className="group text-[15px] text-white/80 transition-colors hover:text-white"
                          >
                            <span className="relative">
                              {l.label}
                              <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-leaf transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100" />
                            </span>
                            {ext && <ArrowUpRight size={12} weight="bold" className="ml-1 inline text-white/40" />}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            <div className="rounded-[24px] bg-white/[0.06] p-6 ring-1 ring-white/10">
              <h3 className="font-display text-lg font-semibold">{t.updates}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{t.updatesSub}</p>
              <a
                href={`https://wa.me/${CONTACT.whatsapp}`}
                target="_blank"
                rel="noopener"
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-navy shadow-[0_10px_24px_-14px_rgb(0_0_0/0.6)] transition-transform hover:-translate-y-0.5"
              >
                <WhatsappLogo size={22} weight="fill" className="text-[#25D366]" />
                {t.join}
              </a>
              <a
                href={CONTACT.phoneHref}
                className="tabular mt-4 flex items-center gap-2 text-sm font-semibold text-white/85 hover:text-white"
              >
                <Phone size={16} weight="fill" className="text-leaf" />
                {CONTACT.phone}
              </a>
              <a
                href={`${p}/contact`}
                className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-white/75 hover:text-white"
              >
                <MapPin size={16} weight="fill" className="mt-0.5 shrink-0 text-leaf" />
                <address className="not-italic">
                  {contactText[lang].address[0]}, {contactText[lang].address[1]}
                </address>
              </a>
            </div>
          </div>

          <div id="disclaimer" className="mt-14 grid gap-2.5 border-t border-white/10 pt-8 text-[13px] leading-relaxed text-white/60">
            <p className="text-[15px] font-semibold text-white">{t.disclaimer}</p>
            <p lang={lang === "en" ? "hi" : "en"} className="text-[15px] font-semibold text-white">
              {other.disclaimer}
            </p>
            <p className="text-[14px] font-semibold text-white/85">{t.awareness}</p>
            <p>{t.calcNote}</p>
            <p>{t.commission}</p>
            <p className="text-[12px] text-white/45">
              {t.photos}: Mixkit,{" "}
              {photoCredits.map((c, i) => (
                <span key={c.href}>
                  <a href={c.href} target="_blank" rel="noopener" className="underline-offset-2 hover:text-white hover:underline">
                    {c.by}
                  </a>{" "}
                  ({c.lic}){i < photoCredits.length - 1 ? ", " : ""}
                </span>
              ))}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-white/55">
            <p>
              © 2026 {t.rights}
            </p>
            <p className="font-semibold text-white/75">{t.arnLine}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
