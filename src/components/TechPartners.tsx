import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { Locale } from "@/i18n";
import { PARTNERS, siteText } from "@/i18n/site";

/*
  Technology partners (client feedback 13 Dec). Official logos as published on
  prudentcorporate.com and assetplus.in. Each logo sits on the background it
  was drawn for: Prudent's dark lettering on white, AssetPlus's white lettering
  on navy. Prudent opens InvestKaro's FundzBazar account-opening link.
*/
export default function TechPartners({ lang }: { lang: Locale }) {
  const t = siteText[lang].partners;
  const cards = [
    { name: "Prudent", href: PARTNERS.fundzbazar, logo: "/partners/prudent.svg", w: 49.19, h: 17.956, plate: "bg-white", line: t.prudentLine, cta: t.prudentCta, img: "h-16 md:h-20" },
    { name: "AssetPlus", href: PARTNERS.assetplus, logo: "/partners/assetplus.webp", w: 961, h: 128, plate: "bg-navy", line: t.assetLine, cta: t.assetCta, img: "h-7 md:h-9" },
  ];
  return (
    <section id="partners" className="bg-white py-16 md:py-24" aria-labelledby="partners-title">
      <div className="mx-auto max-w-[1100px] px-5 md:px-10">
        <div className="text-center">
          <h2 id="partners-title" className="font-display text-balance text-[2rem] font-semibold leading-tight tracking-[-0.025em] text-navy md:text-[2.6rem]">
            {t.title}
          </h2>
          <p className="mt-3 text-[17px] text-navy/65">{t.sub}</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {cards.map((c) => (
            <a
              key={c.name}
              href={c.href}
              target="_blank"
              rel="noopener"
              className="group flex flex-col overflow-hidden rounded-[24px] border border-line bg-white transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-36px_rgb(20_33_61/0.4)]"
            >
              <span className={`grid h-36 place-items-center border-b border-line md:h-44 ${c.plate}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.logo} alt={c.name} width={c.w} height={c.h} loading="lazy" className={`${c.img} w-auto`} />
              </span>
              <span className="flex flex-1 flex-col p-6 md:p-7">
                <span className="text-[16px] leading-relaxed text-navy/70">{c.line}</span>
                <span className="mt-5 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-navy px-5 text-[15px] font-semibold text-white transition-colors group-hover:bg-forest">
                  {c.cta}
                  <ArrowUpRight size={17} weight="bold" />
                </span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
