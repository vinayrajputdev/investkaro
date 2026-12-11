"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, FilePdf, WhatsappLogo, Warning } from "@phosphor-icons/react";
import { CONTACT, type Locale } from "@/i18n";
import { commonText } from "@/i18n/calc-common";
import { shortR } from "@/lib/fmt";

/*
  Building blocks for the two detailed calculators, in the site's shape
  system: section panels 24px, inner cards 14px, buttons and chips pills.
  Everything marked .no-print is dropped from the PDF report.
*/

/** Keeps calculator inputs across the EN / HI switch and reloads (brief L-02). */
export function usePersisted<T extends object>(key: string, defaults: T) {
  const [state, setState] = useState<T>(defaults);
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(key);
      // Read after hydration so server and client HTML match.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setState({ ...defaults, ...JSON.parse(raw) });
    } catch {}
    loaded.current = true;
    // defaults is a module constant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      sessionStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);
  const set = (patch: Partial<T>) => setState((s) => ({ ...s, ...patch }));
  return [state, set] as const;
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
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy font-display text-sm font-semibold text-white tabular">{n}</span>
        <h2 className="font-display text-[1.15rem] font-semibold tracking-[-0.01em] text-navy">{title}</h2>
      </div>
      {hint && <p className="mt-1 pl-11 text-sm text-navy/60">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Tiles<T extends string>({
  items,
  value,
  onPick,
  min = 150,
}: {
  items: { id: T; t: string; d: string }[];
  value: T;
  onPick: (id: T) => void;
  min?: number;
}) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))` }}>
      {items.map((it) => {
        const on = it.id === value;
        return (
          <button
            key={it.id}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(it.id)}
            className={`rounded-[14px] border px-3.5 py-3 text-left transition-[background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] ${
              on
                ? "border-navy bg-navy text-white shadow-[0_14px_30px_-18px_rgb(20_33_61/0.8)]"
                : "border-line bg-white text-navy hover:border-forest/40 hover:bg-moss/50"
            }`}
          >
            <span className="block text-[14px] font-semibold leading-snug">{it.t}</span>
            <span className={`mt-0.5 block text-[12.5px] leading-snug ${on ? "text-white/70" : "text-navy/55"}`}>{it.d}</span>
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
  sub?: string;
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
  const id = `f-${label.replace(/\W+/g, "-").toLowerCase()}`;
  const fill = `${Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))}%`;
  const unit = kind === "pct" ? "%" : kind === "yr" ? yr : "";
  return (
    <div className="rounded-[14px] border border-line bg-white p-4">
      <label htmlFor={id} className="block text-[14px] font-semibold leading-snug text-navy">
        {label}
        {sub && <span className="mt-0.5 block text-[12.5px] font-normal text-navy/55">{sub}</span>}
      </label>
      <div className="mt-2.5 flex items-center gap-2 rounded-[12px] bg-wash px-3 ring-1 ring-transparent transition focus-within:bg-white focus-within:ring-forest/40">
        {kind === "money" && <span className="text-[15px] font-semibold text-navy/50">₹</span>}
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
          className="h-11 w-full min-w-0 bg-transparent text-[17px] font-semibold text-navy tabular outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        {unit && <span className="shrink-0 text-[14px] font-semibold text-navy/50">{unit}</span>}
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="leaf-range mt-1"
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

/** Report actions (brief D-11, E-10): PDF, WhatsApp share, talk to InvestKaro. */
export function ActionBar({ lang, title, file }: { lang: Locale; title: string; file: string }) {
  const c = commonText[lang];
  const pdf = () => {
    const prev = document.title;
    document.querySelectorAll("details").forEach((d) => (d.open = true));
    // Brief F-05: InvestKaro_<Calc>_<DDMMYYYY>. Date read at click time, not during prerender.
    const d = new Date();
    const p2 = (n: number) => String(n).padStart(2, "0");
    document.title = `${file}_${p2(d.getDate())}${p2(d.getMonth() + 1)}${d.getFullYear()}`;
    window.print();
    setTimeout(() => (document.title = prev), 800);
  };
  const share = () => {
    const url = window.location.href;
    window.open(`https://wa.me/?text=${encodeURIComponent(c.shareMsg(title, url))}`, "_blank", "noopener");
  };
  return (
    <div className="no-print">
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={pdf}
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
          className="inline-flex h-12 items-center gap-2 rounded-full bg-navy px-5 text-[15px] font-semibold text-white transition-transform active:scale-[0.97]"
        >
          {c.talk}
          <ArrowUpRight size={18} weight="bold" />
        </a>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-navy/55">
        <Rich text={c.pdfHint} />
      </p>
    </div>
  );
}

/** PDF-only cover: gradient strip with the logo, title, date and the inputs (brief F-02, F-03). */
export function ReportCover({ lang, title, rows }: { lang: Locale; title: string; rows: [string, string][] }) {
  const c = commonText[lang];
  const [date, setDate] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { const d = new Date(); setDate(`${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`); }, []);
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

/** Navy band repeated at the foot of every PDF page (brief F-02, R-01, R-02). */
export function PrintFooter({ lang }: { lang: Locale }) {
  const c = commonText[lang];
  // Brief F-02: navy footer with the ARN on every printed page. Drawn as a
  // page margin box, since Chromium clips fixed elements placed in the margin.
  const esc = (x: string) => x.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const l1 = esc(`${c.by} · ${c.amfi} · ${CONTACT.phone}`);
  const css = `@media print{@page{@bottom-left{content:"${l1}\\A ${esc(c.std)}"}}}`;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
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
