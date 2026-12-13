"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, FilePdf, PencilSimple, WhatsappLogo, Warning } from "@phosphor-icons/react";
import { CONTACT, type Locale } from "@/i18n";
import { commonText } from "@/i18n/calc-common";
import { calcPagesText } from "@/i18n/calc-pages";
import type { CalcKey } from "./registry";
import { shortR } from "@/lib/fmt";
import { CALC_INTEREST, PREPARED_EVENT } from "@/lib/report";
import { ReportDialog } from "./report/ReportDialog";
import { NextSteps } from "./report/blocks";

export { NextSteps, Qr, RiskNote } from "./report/blocks";

/*
  Building blocks for the two detailed calculators, in the site's shape
  system: section panels 24px, inner cards 14px, buttons and chips pills.
  Everything marked .no-print is dropped from the PDF report.
*/

/** Keeps calculator inputs across the EN / HI switch and reloads (brief L-02). */
export function usePersisted<T extends object>(key: string, defaults: T) {
  const [state, setState] = useState<T>(defaults);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      // A shared results link carries the inputs in ?d=; otherwise use this tab's saved inputs.
      const shared = new URLSearchParams(window.location.search).get("d");
      const raw = shared ? decodeState(shared) : sessionStorage.getItem(key);
      // Read after hydration so server and client HTML match.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setState({ ...defaults, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
    // defaults is a module constant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  // Save only once the stored inputs have been applied, so defaults never
  // overwrite them (React runs effects twice in development).
  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state, ready]);
  const set = (patch: Partial<T>) => setState((s) => ({ ...s, ...patch }));
  return [state, set, ready] as const;
}

/** Inputs JSON to the URL-safe base64 used in ?d= (brief D-12). */
export const encodeState = (json: string) => btoa(String.fromCharCode(...new TextEncoder().encode(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function decodeState(d: string) {
  const b = atob(d.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(b, (ch) => ch.charCodeAt(0)));
}

/** Results page: keeps the inputs in the address so the WhatsApp link opens the same report. */
export function useShareableUrl(state: object, ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    url.searchParams.set("d", encodeState(JSON.stringify(state)));
    window.history.replaceState(window.history.state, "", url);
  }, [state, ready]);
}

/** The centred form: one white card, steps split by thin rules, one big button at the end. */
export function FormCard({ children, href, label, note }: { children: ReactNode; href: string; label: string; note: string }) {
  return (
    <div className="relative z-10 mx-auto -mt-20 max-w-[1040px] rounded-[28px] border border-line bg-white p-6 shadow-[0_40px_90px_-50px_rgb(20_33_61/0.55)] sm:p-10 md:-mt-24 md:p-12">
      <div className="grid gap-10 [&>section+section]:border-t [&>section+section]:border-line [&>section+section]:pt-10">{children}</div>
      <div className="mt-10 border-t border-line pt-8 text-center">
        <Link
          href={href}
          className="inline-flex h-16 w-full items-center justify-center gap-3 rounded-full bg-amber px-8 text-[18px] font-semibold text-navy shadow-[0_16px_34px_-14px_rgb(244_168_29/0.9)] transition-transform hover:-translate-y-0.5 active:scale-[0.98] sm:w-auto sm:min-w-[340px]"
        >
          {label}
          <ArrowRight size={22} weight="bold" />
        </Link>
        <p className="mt-3 text-[13.5px] text-navy/55">{note}</p>
      </div>
    </div>
  );
}

/** Top of the results page: back to the form. */
export function EditInputs({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="no-print inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14.5px] font-semibold text-navy ring-1 ring-line transition-colors hover:ring-forest/40">
      <PencilSimple size={18} weight="bold" />
      {label}
    </Link>
  );
}

/** **bold** markers in copy. `hl` turns them into amber highlights (plain-words box). */
export function Rich({ text, hl = false }: { text: string; hl?: boolean }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          hl ? (
            <mark key={i} className="rounded-[6px] bg-amber/85 px-1.5 py-0.5 font-semibold text-navy [box-decoration-break:clone]">
              {p}
            </mark>
          ) : (
            <b key={i} className="font-semibold text-navy">
              {p}
            </b>
          )
        ) : (
          p
        ),
      )}
    </>
  );
}

export function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="no-print">
      <div className="flex items-center gap-3">
        <span className="bg-brand grid size-11 shrink-0 place-items-center rounded-full font-display text-[17px] font-semibold text-navy tabular">{n}</span>
        <h2 className="font-display text-[1.4rem] font-semibold tracking-[-0.015em] text-navy md:text-[1.6rem]">{title}</h2>
      </div>
      {hint && <p className="mt-1.5 pl-14 text-[15px] text-navy/60">{hint}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function Tiles<T extends string>({
  items,
  value,
  onPick,
  min = 190,
}: {
  items: { id: T; t: string; d: string }[];
  value: T;
  onPick: (id: T) => void;
  min?: number;
}) {
  return (
    <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))` }}>
      {items.map((it) => {
        const on = it.id === value;
        return (
          <button
            key={it.id}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(it.id)}
            className={`rounded-[16px] border-2 px-4 py-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] ${
              on
                ? "border-navy bg-navy text-white shadow-[0_14px_30px_-18px_rgb(20_33_61/0.8)]"
                : "border-line bg-white text-navy hover:border-forest/40 hover:bg-moss/50"
            }`}
          >
            <span className="block text-[16px] font-semibold leading-snug">{it.t}</span>
            <span className={`mt-1 block text-[13.5px] leading-snug ${on ? "text-white/70" : "text-navy/55"}`}>{it.d}</span>
          </button>
        );
      })}
    </div>
  );
}

type Kind = "money" | "pct" | "yr";

/** Number box and slider kept in sync (brief D-01), with quick-pick chips. */
export function Field({
  label,
  sub,
  value,
  onChange,
  min,
  max,
  step,
  kind,
  quick,
  lang,
  yr,
  children,
}: {
  label: string;
  sub?: ReactNode;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  kind: Kind;
  quick?: number[];
  lang: Locale;
  yr: string;
  children?: ReactNode;
}) {
  const [text, setText] = useState(String(value));
  const [focused, setFocused] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (!focused) setText(String(value)); }, [value, focused]);
  // useId, not the label: Devanagari labels would all turn into the same dashes.
  const id = useId();
  const fill = `${Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))}%`;
  const unit = kind === "pct" ? "%" : kind === "yr" ? yr : "";
  return (
    <div className="rounded-[18px] border border-line bg-white p-5 transition-colors focus-within:border-forest/40">
      <label htmlFor={id} className="block text-[16px] font-semibold leading-snug text-navy">
        {label}
        {sub && <span className="mt-1 block text-[13.5px] font-normal text-navy/55">{sub}</span>}
      </label>
      <div className="mt-3 flex items-center gap-2 rounded-[14px] bg-wash px-4 ring-1 ring-transparent transition focus-within:bg-white focus-within:ring-forest/40">
        {kind === "money" && <span className="text-[20px] font-semibold text-navy/50">₹</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={text}
          min={min}
          max={max}
          step={step}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            setText(e.target.value);
            const v = parseFloat(e.target.value);
            if (!Number.isNaN(v)) onChange(v);
          }}
          className="h-14 w-full min-w-0 bg-transparent text-[22px] font-semibold text-navy tabular outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        {unit && <span className="shrink-0 text-[16px] font-semibold text-navy/50">{unit}</span>}
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="leaf-range mt-3"
        style={{ ["--fill" as string]: fill }}
      />
      {quick && quick.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {quick.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onChange(q)}
              className={`h-8 rounded-full px-3 text-[12.5px] font-semibold tabular transition-colors ${
                q === value ? "bg-forest text-white" : "bg-wash text-navy/75 hover:bg-moss hover:text-forest"
              }`}
            >
              {kind === "money" ? shortR(q, lang) : q}
            </button>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}

export function Check({ label, sub, checked, onChange }: { label: string; sub: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-[14px] border border-line bg-white p-4 transition-colors hover:border-forest/40">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-forest" />
      <span>
        <span className="block text-[14px] font-semibold text-navy">{label}</span>
        <span className="mt-0.5 block text-[12.5px] text-navy/55">{sub}</span>
      </span>
    </label>
  );
}

export function Warn({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="mt-3 flex gap-3 rounded-[14px] border border-amber/60 bg-[#fff6e4] p-3.5 text-[13.5px] leading-relaxed text-navy">
      <Warning size={20} weight="fill" className="mt-0.5 shrink-0 text-amber" />
      <div>{children}</div>
    </div>
  );
}

type Tone = "plain" | "gain" | "accent" | "warn" | "muted" | "a" | "b";
const toneText: Record<Tone, string> = {
  plain: "text-navy",
  gain: "text-forest",
  accent: "text-sky",
  warn: "text-risk",
  muted: "text-navy",
  a: "text-navy",
  b: "text-forest",
};
const toneRing: Record<Tone, string> = {
  plain: "border-line",
  gain: "border-line",
  accent: "border-line",
  warn: "border-line",
  muted: "border-line",
  a: "border-navy/30",
  b: "border-forest/40",
};

export function Stat({ k, v, s, tone = "plain", tag }: { k: string; v: string; s?: string; tone?: Tone; tag?: string }) {
  return (
    <div className={`avoid-break rounded-[14px] border bg-white p-4 ${toneRing[tone]}`}>
      <div className="flex items-center gap-2">
        {tag && (
          <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide ${tone === "b" ? "bg-moss text-forest" : "bg-navy/[0.07] text-navy"}`}>{tag}</span>
        )}
        <span className="text-[12.5px] font-semibold leading-snug text-navy/60">{k}</span>
      </div>
      <div className={`mt-1.5 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] tabular ${toneText[tone]}`}>{v}</div>
      {s && <div className="mt-1 text-[12px] leading-snug text-navy/55">{s}</div>}
    </div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]">{children}</div>;
}

const panelTone = {
  white: "border-line bg-white",
  moss: "border-forest/25 bg-moss/60",
  amber: "border-amber/40 bg-[#fffaf0]",
  risk: "border-risk/30 bg-[#fdf3f2]",
};

export function Panel({
  title,
  sub,
  tone = "white",
  icon,
  children,
  className = "",
}: {
  title?: string;
  sub?: ReactNode;
  tone?: keyof typeof panelTone;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`avoid-break rounded-[24px] border p-5 md:p-7 ${panelTone[tone]} ${className}`}>
      {title && (
        <div className="flex items-start gap-3">
          {icon && <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-forest ring-1 ring-line">{icon}</span>}
          <div>
            <h3 className="font-display text-[1.15rem] font-semibold leading-snug tracking-[-0.01em] text-navy md:text-[1.25rem]">{title}</h3>
            {sub && <div className="mt-1 text-[14px] leading-relaxed text-navy/60">{sub}</div>}
          </div>
        </div>
      )}
      <div className={title ? "mt-5" : ""}>{children}</div>
    </section>
  );
}

export function Legend({ items }: { items: { c: string; l: string; dash?: boolean }[] }) {
  return (
    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-navy/75">
      {items.map((it) => (
        <span key={it.l} className="inline-flex items-center gap-2">
          {it.dash ? (
            <span className="h-0 w-5 border-t-2 border-dashed" style={{ borderColor: it.c }} />
          ) : (
            <span className="size-3 rounded-[4px]" style={{ background: it.c }} />
          )}
          {it.l}
        </span>
      ))}
    </div>
  );
}

/**
 * Report actions (brief D-11, E-10): PDF, WhatsApp share, talk to InvestKaro.
 * `calc` and `summary` (a one-line description of the inputs, in the active
 * language) pre-fill the enquiry form at #talk: CtaEnquiry reads the
 * data-interest and data-context attributes of the link that was clicked.
 * `file` is the PDF name stem, e.g. "InvestKaro_Planner" (brief F-05).
 */
export function ActionBar({
  lang,
  title,
  file,
  calc,
  summary,
}: {
  lang: Locale;
  title: string;
  file: string;
  calc?: CalcKey;
  summary?: string;
}) {
  const c = commonText[lang];
  const [open, setOpen] = useState(false);
  const name = calc ? calcPagesText[lang][calc].name : title;
  const context = summary ? `${name}: ${summary}` : name;
  const share = () => {
    const url = window.location.href;
    window.open(`https://wa.me/?text=${encodeURIComponent(c.shareMsg(title, url))}`, "_blank", "noopener");
  };
  return (
    <div className="no-print">
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-amber px-5 text-[15px] font-semibold text-navy shadow-[0_10px_24px_-12px_rgb(244_168_29/0.9)] transition-transform active:scale-[0.97]"
        >
          <FilePdf size={20} weight="fill" />
          {c.pdf}
        </button>
        <button
          type="button"
          onClick={share}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-navy ring-1 ring-line transition-transform hover:ring-forest/40 active:scale-[0.97]"
        >
          <WhatsappLogo size={20} weight="fill" className="text-[#25D366]" />
          {c.share}
        </button>
        <a
          href="#talk"
          data-interest={calc ? CALC_INTEREST[calc] : undefined}
          data-context={context}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-navy px-5 text-[15px] font-semibold text-white transition-transform active:scale-[0.97]"
        >
          {c.talk}
          <ArrowUpRight size={18} weight="bold" />
        </a>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-navy/55">
        <Rich text={c.pdfHint} />
      </p>
      <ReportDialog lang={lang} open={open} onClose={() => setOpen(false)} file={file} calc={calc} context={context} />
    </div>
  );
}

/** PDF-only cover: gradient strip with the logo, title, date and time, language, "Prepared for" and the inputs (brief F-02, F-03, F-05). */
export function ReportCover({ lang, title, rows }: { lang: Locale; title: string; rows: [string, string][] }) {
  const c = commonText[lang];
  const [date, setDate] = useState("");
  const [prepared, setPrepared] = useState("");
  useEffect(() => {
    const d = new Date();
    const p2 = (n: number) => String(n).padStart(2, "0");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDate(`${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} · ${c.time} ${p2(d.getHours())}:${p2(d.getMinutes())}`);
    const onName = (e: Event) => setPrepared((e as CustomEvent<string>).detail);
    window.addEventListener(PREPARED_EVENT, onName);
    return () => window.removeEventListener(PREPARED_EVENT, onName);
  }, [c.time]);
  return (
    <div className="print-only avoid-break mb-5 overflow-hidden rounded-[18px] border border-line">
      <div className="flex items-center justify-between gap-4 bg-brand px-6 py-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-white.svg" alt="InvestKaro" className="h-10 w-auto" />
        <div className="text-right text-white">
          <div className="font-display text-[18px] font-semibold leading-tight">{title}</div>
          <div className="text-[11.5px] text-white/90">
            {c.date} {date} · {lang === "hi" ? "हिंदी" : "English"}
          </div>
        </div>
      </div>
      <div className="px-6 py-4">
        {/* data-prep*: filled in directly when the other language's report is copied in (report/printReport.ts). */}
        <div data-prep hidden={!prepared} className="mb-2 text-[13px] text-navy">
          {c.prepared}: <b data-prep-name className="font-semibold">{prepared}</b>
        </div>
        <div className="text-[11.5px] text-navy/60">
          {c.by} · {c.amfi}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-x-5 gap-y-1.5 border-t border-line pt-3 text-[12px] text-navy/70">
          {rows.map(([k, v]) => (
            <span key={k}>
              {k}: <b className="font-semibold text-navy tabular">{v}</b>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Navy band repeated at the foot of every PDF page (brief F-02, R-01, R-02),
 * plus the "Next steps" block with QR codes (F-03 item 8). Pass
 * `steps={false}` if the calculator places <NextSteps> itself.
 */
export function PrintFooter({ lang, steps = true }: { lang: Locale; steps?: boolean }) {
  const c = commonText[lang];
  // Brief F-02: navy footer with the ARN on every printed page. Drawn as a
  // page margin box, since Chromium clips fixed elements placed in the margin.
  const esc = (x: string) => x.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const l1 = esc(`${c.by} · ${c.amfi} · ${CONTACT.phone}`);
  const css = `@media print{@page{@bottom-left{content:"${l1}\\A ${esc(c.std)}"}}}`;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {steps && <NextSteps lang={lang} />}
    </>
  );
}

/** Measures the width a chart has, so its text stays a readable size on phones. */
export function useWidth<T extends HTMLElement>(fallback = 760) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}
