import type { CSSProperties } from "react";
import type { Dict } from "@/i18n";
import { Reveal } from "./motion";

// Fund-house logos, taken from each AMC's own website (SBI from Wikimedia
// Commons; the Axis file is their white logo recoloured to Axis burgundy).
// CONFIRM WITH CLIENT: show only fund houses InvestKaro is empanelled with.
// Still to source: HDFC, Kotak, Motilal Oswal, Bandhan (sites block downloads).
const logos: { name: string; src: string; wide?: boolean }[] = [
  { name: "SBI Mutual Fund", src: "/logos/sbi.svg" },
  { name: "ICICI Prudential Mutual Fund", src: "/logos/icici.svg" },
  { name: "Nippon India Mutual Fund", src: "/logos/nippon.webp", wide: true },
  { name: "Axis Mutual Fund", src: "/logos/axis.svg" },
  { name: "Aditya Birla Sun Life Mutual Fund", src: "/logos/absl.webp" },
  { name: "UTI Mutual Fund", src: "/logos/uti.webp" },
  { name: "Mirae Asset Mutual Fund", src: "/logos/mirae.webp" },
  { name: "DSP Mutual Fund", src: "/logos/dsp.svg" },
  { name: "Tata Mutual Fund", src: "/logos/tata.webp" },
  { name: "Franklin Templeton", src: "/logos/franklin.webp", wide: true },
  { name: "PPFAS Mutual Fund", src: "/logos/ppfas.webp" },
  { name: "Canara Robeco Mutual Fund", src: "/logos/canara.webp", wide: true },
  { name: "HSBC Mutual Fund", src: "/logos/hsbc.svg", wide: true },
  { name: "Invesco Mutual Fund", src: "/logos/invesco.webp" },
];

// Two endless rows in opposite directions, seven different logos each, so no logo is
// ever on screen in both rows. Seven tiles outrun the widest screen, so the loop is
// seamless. Hover pauses (globals.css .marquee-wrap).
export default function FundHouses({ t }: { t: Dict["funds"] }) {
  const rows = [logos.slice(0, 7), logos.slice(7)];
  return (
    <section aria-labelledby="funds-title" className="relative overflow-hidden border-b border-line bg-white py-16 md:py-24">
      <Reveal className="mx-auto max-w-[1240px] px-6 md:px-10">
        <h2
          id="funds-title"
          className="font-display mx-auto max-w-[17ch] text-balance text-center text-[1.9rem] font-semibold leading-[1.15] tracking-[-0.02em] text-navy sm:text-[2.4rem] md:text-[2.8rem]"
        >
          {t.title}
        </h2>
      </Reveal>
      <div className="marquee-wrap mt-12 grid gap-4 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        {rows.map((r, i) => (
          <Row key={i} items={r} dur={["42s", "48s"][i]} reverse={i === 1} />
        ))}
      </div>
    </section>
  );
}

function Row({ items, dur, reverse }: { items: typeof logos; dur: string; reverse?: boolean }) {
  return (
    <div className="overflow-hidden">
      <ul className={`marquee flex w-max gap-4 ${reverse ? "marquee-rev" : ""}`} style={{ "--dur": dur } as CSSProperties}>
        {[...items, ...items].map((l, k) => (
          <li key={k} aria-hidden={k >= items.length ? true : undefined} className="w-[220px] shrink-0 md:w-[260px]">
            <div
              className={`group grid h-[88px] place-items-center rounded-[20px] border border-line bg-white transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-[0_20px_44px_-24px_rgb(20_33_61/0.4)] md:h-[104px] ${l.wide ? "px-4" : "px-7"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={l.src}
                alt={k < items.length ? `${l.name} logo` : ""}
                loading="lazy"
                decoding="async"
                className="max-h-[48px] w-full object-contain transition-transform duration-300 group-hover:scale-105 md:max-h-[58px]"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
