"use client";

import { useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import QRCode from "qrcode";
import { Warning } from "@phosphor-icons/react";
import { CONTACT, type Locale } from "@/i18n";
import { commonText } from "@/i18n/calc-common";

/** A QR code drawn as one SVG path (sharp at any print size, no canvas). */
export function Qr({ value, label, size = "30mm" }: { value: string; label: string; size?: string }) {
  if (!value) return <div style={{ width: size, height: size }} />;
  const m = QRCode.create(value, { errorCorrectionLevel: "M" }).modules;
  const q = 2; // quiet zone, in modules
  let d = "";
  for (let r = 0; r < m.size; r++) for (let c = 0; c < m.size; c++) if (m.get(r, c)) d += `M${c + q} ${r + q}h1v1h-1z`;
  const n = m.size + q * 2;
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" style={{ width: size, height: size }}>
      <rect width={n} height={n} fill="#fff" />
      <path d={d} fill="#14213d" />
    </svg>
  );
}

/**
 * PDF-only "Next steps" with QR codes to InvestKaro's WhatsApp and to this
 * report online (brief F-03 item 8). PrintFooter renders it by default.
 */
export function NextSteps({ lang }: { lang: Locale }) {
  const c = commonText[lang];
  const [url, setUrl] = useState("");
  useEffect(() => {
    // The address changes as inputs change (useShareableUrl): read it again just before printing.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(window.location.href);
    const before = () => flushSync(() => setUrl(window.location.href));
    window.addEventListener("beforeprint", before);
    return () => window.removeEventListener("beforeprint", before);
  }, []);
  const wa = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(c.waMsg)}`;
  return (
    <section className="print-only avoid-break mt-4 rounded-[14px] border border-line p-5" aria-label={c.nextTitle}>
      <h3 className="font-display text-[15px] font-semibold text-navy">{c.nextTitle}</h3>
      <div className="mt-3 flex items-start gap-6">
        <div className="flex-1">
          <ol className="list-decimal space-y-1.5 pl-5 text-[12px] leading-relaxed text-navy/80">
            {c.nextItems.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
          <p className="mt-3 text-[12.5px] font-semibold text-navy">
            {c.callWa}: <span className="tabular">{CONTACT.phone}</span>
          </p>
        </div>
        <figure className="w-[34mm] shrink-0 text-center">
          <Qr value={wa} label={c.qrWa} />
          <figcaption className="mt-1 text-[10px] leading-snug text-navy/70">{c.qrWa}</figcaption>
        </figure>
        <figure className="w-[34mm] shrink-0 text-center">
          <Qr value={url} label={c.qrWeb} />
          <figcaption className="mt-1 text-[10px] leading-snug text-navy/70">{c.qrWeb}</figcaption>
        </figure>
      </div>
    </section>
  );
}

/**
 * Risk note for the chosen fund category (brief F-03 item 6). Prints by
 * default; pass `screen` to show it on the page too.
 */
export function RiskNote({
  lang,
  category,
  children,
  screen = false,
}: {
  lang: Locale;
  /** The fund category's name, shown beside the title. */
  category?: string;
  /** The category's risk line, in the active language. */
  children: ReactNode;
  screen?: boolean;
}) {
  const c = commonText[lang];
  return (
    <section className={`${screen ? "" : "print-only "}avoid-break rounded-[14px] border border-amber/60 bg-[#fff6e4] p-4`}>
      <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-navy">
        <Warning size={18} weight="fill" className="shrink-0 text-amber" />
        {c.riskTitle}
        {category && <span className="font-normal text-navy/60">· {category}</span>}
      </h3>
      <div className="mt-1.5 text-[12.5px] leading-relaxed text-navy/80">{children}</div>
    </section>
  );
}
