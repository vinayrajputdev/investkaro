"use client";

import { useEffect, useRef, useState } from "react";
import { ChartLineUp, ChatsCircle, Coins, ImageSquare, Percent, Scales, Table, Trash } from "@phosphor-icons/react";
import type { Locale } from "@/i18n";
import { policyText } from "@/i18n/calc-policy";
import { commonText } from "@/i18n/calc-common";
import { inr, pct, shortR } from "@/lib/fmt";
import * as L from "@/lib/policy";
import { ActionBar, EditInputs, FormCard, useShareableUrl, Check, Field, Legend, Panel, PrintFooter, ReportCover, Rich, Stat, StatGrid, Step, Tiles, Warn, usePersisted } from "./kit";
import { C, HBars, IrrBars, Lines, MoneyLines } from "./charts";

/* ---- Benefit Illustration, image or PDF (brief E-06) ---- */
type Shot = { pages: string[]; name: string; total: number } | null;
const SHOT_KEY = "ik-policy-img";
/** Survives the client-side move from the form to the results page, even when sessionStorage is full. */
let shotCache: Shot = null;
const MAX_PAGES = 20;
const isPdf = (f: File) => f.type === "application/pdf" || /\.pdf$/i.test(f.name || "");

/**
 * Renders each page of a PDF to a JPEG, in the browser. pdf.js is loaded only
 * here, when a PDF is chosen. The legacy build runs on older phone browsers
 * too; Turbopack bundles the worker from the `new URL(..., import.meta.url)`
 * reference (Next docs: guides/lazy-loading, "new URL() and new Worker()").
 */
async function pdfPages(file: File) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  if (!pdfjs.GlobalWorkerOptions.workerPort) {
    pdfjs.GlobalWorkerOptions.workerPort = new Worker(new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url), { type: "module" });
  }
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const doc = await task.promise;
  try {
    const total = doc.numPages;
    const pages: string[] = [];
    for (let i = 1; i <= Math.min(total, MAX_PAGES); i++) {
      const page = await doc.getPage(i);
      // about 1300 px wide: sharp on A4 print, small enough to keep in the tab
      const scale = Math.min(2.5, 1300 / page.getViewport({ scale: 1 }).width);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport, background: "#ffffff" }).promise;
      pages.push(canvas.toDataURL("image/jpeg", 0.82));
      page.cleanup();
    }
    return { pages, total };
  } finally {
    await task.destroy();
  }
}

export default function PolicyCompare({ lang, page }: { lang: Locale; page: "form" | "results" }) {
  const t = policyText[lang];
  const c = commonText[lang];
  const [S, set, ready] = usePersisted<L.PolicyState>("ik-policy", L.POLICY_DEFAULTS);
  useShareableUrl(S, ready && page === "results");
  const sr = (v: number) => shortR(v, lang);
  const yr = t.yrs;
  const yw = (n: number) => `${n} ${yr}`;

  /* ---- attached Benefit Illustration: an image or a PDF (brief E-06) ----
     Kept in this browser tab only (memory + sessionStorage), never uploaded.
     A PDF is turned into one image per page right here, in the browser. */
  const [shot, setShotRaw] = useState<Shot>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const setShot = (v: Shot) => {
    shotCache = v;
    setShotRaw(v);
    try {
      if (v) sessionStorage.setItem(SHOT_KEY, JSON.stringify(v));
      else sessionStorage.removeItem(SHOT_KEY);
    } catch {
      // Too big for sessionStorage: the in-memory copy still reaches the results page.
      try {
        sessionStorage.removeItem(SHOT_KEY);
      } catch {}
    }
  };
  useEffect(() => {
    let v: Shot = shotCache;
    if (!v)
      try {
        const r = sessionStorage.getItem(SHOT_KEY);
        if (r) {
          const o = JSON.parse(r);
          // older format: { data, name }
          v = Array.isArray(o.pages) ? o : o.data ? { pages: [o.data], name: o.name || "", total: 1 } : null;
        }
      } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (v) setShotRaw(v);
  }, []);
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const load = (f?: File | null) => {
    if (!f) return;
    setErr(false);
    if (isPdf(f)) {
      setBusy(true);
      pdfPages(f)
        .then(({ pages, total }) => setShot({ pages, name: f.name || "", total }))
        .catch(() => setErr(true))
        .finally(() => setBusy(false));
      return;
    }
    if (!/^image\//.test(f.type)) return;
    const r = new FileReader();
    r.onload = () => setShot({ pages: [String(r.result)], name: f.name || "", total: 1 });
    r.readAsDataURL(f);
  };
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const it of items) {
        if (it.kind !== "file") continue;
        const f = it.getAsFile();
        if (f && (it.type.startsWith("image") || isPdf(f))) return load(f);
      }
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
    // load only calls state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- maths ---- */
  const T = L.horizon(S);
  const lic = L.licCalc(S);
  const aLo = L.swpAmtFor(S, S.ret),
    aHi = L.swpAmtFor(S, S.retHi);
  const mf = L.mfCalc(S, S.ret, S.swp, aLo);
  const mfH = L.mfCalc(S, S.retHi, S.swp, aHi);
  const pure = L.mfCalc(S, S.ret, "none", 0);
  const pureH = L.mfCalc(S, S.retHi, "none", 0);
  /* bad / normal / good market, all drawing the normal plan's amount (brief E-03) */
  const paths = L.scenarios(S, aLo);
  const pathColor = { bad: C.low, normal: C.mf, good: C.mf2 };
  const diff = mf.total - lic.got;
  const payN = L.payoutYears(S);
  const first = L.firstPayYear(S);

  const field = (key: keyof L.PolicyState, label: string, sub: string, min: number, max: number, step: number, kind: "money" | "pct" | "yr", quick?: number[]) => (
    <Field
      key={key}
      label={label}
      sub={sub || undefined}
      value={S[key] as number}
      onChange={(v) => set({ [key]: v } as Partial<L.PolicyState>)}
      min={min}
      max={max}
      step={step}
      kind={kind}
      quick={quick}
      lang={lang}
      yr={yr}
    />
  );

  const once = S.freq === "single";
  const qk = once
    ? [100000, 250000, 500000, 1000000, 2500000]
    : S.freq === "daily"
      ? [50, 100, 200, 500]
      : S.freq === "monthly"
        ? [1000, 2500, 5000, 10000, 25000]
        : S.freq === "quarterly"
          ? [5000, 10000, 25000, 50000]
          : S.freq === "half"
            ? [10000, 25000, 50000, 100000]
            : [25000, 50000, 100000, 200000, 500000];

  /* ---- year-by-year lines ---- */
  const byYear: Record<number, number> = {},
    premY: Record<number, number> = {};
  lic.pay.forEach((p) => {
    const y = Math.round(p.m / 12);
    byYear[y] = (byYear[y] || 0) + p.a;
  });
  lic.prem.forEach((p) => {
    const y = Math.floor(p.m / 12) + 1;
    premY[y] = (premY[y] || 0) + p.a;
  });
  const sPol: number[] = [],
    sPrem: number[] = [],
    sMf: number[] = [];
  {
    let run = 0,
      cp = 0;
    for (let k = 0; k <= T; k++) {
      if (k > 0) {
        run += byYear[k] || 0;
        cp += premY[k] || 0;
      }
      sPol.push(run);
      sPrem.push(cp);
      sMf.push(k === 0 ? 0 : (mf.rows[k - 1]?.bal ?? 0));
    }
  }

  /* ---- side-by-side ledger ---- */
  const ledger: [string, string, string, string][] = [[t.rOut, inr(lic.paid), inr(lic.paid + mf.extra), inr(lic.paid + mfH.extra)]];
  if (S.term > 0)
    ledger.push([t.rTerm, "n/a", inr(mf.termPaid), inr(mfH.termPaid)], [t.rInv, "n/a", inr(mf.invested), inr(mfH.invested)]);
  /* Brief E-02: total paid, total received, final value, post-tax value, IRR,
     inflation-adjusted value, on both sides. The policy amounts are taken as
     tax-free (10(10D)), so before and after tax are the same for A. */
  ledger.push(
    [t.rGross, inr(lic.got), inr(mf.total + mf.tax), inr(mfH.total + mfH.tax)],
    [t.rTax, t.rTaxNil, inr(mf.tax), inr(mfH.tax)],
    [t.rIn, inr(lic.got), inr(mf.total), inr(mfH.total)],
    [t.rLeft, inr(0), inr(mf.netLeft), inr(mfH.netLeft)],
    [t.rReal(S.infl), inr(lic.real), inr(mf.real), inr(mfH.real)],
    [t.rIrr, pct(lic.irr), pct(mf.irr), pct(mfH.irr)],
    [t.rPer, `${(lic.got / Math.max(1, lic.paid)).toFixed(2)}x`, `${(mf.total / Math.max(1, lic.paid)).toFixed(2)}x`, `${(mfH.total / Math.max(1, lic.paid)).toFixed(2)}x`],
  );

  /* ---- plain words ---- */
  const how =
    S.swp === "match"
      ? t.talk.howMatch
      : S.swp === "custom"
        ? t.talk.howCustom(Math.round(L.pptOf(S)), Math.round(S.swpWait), sr(mf.perWd), S.swpFreq === "monthly", L.swpYears(S))
        : t.talk.howNone;
  const talk = [
    t.talk.p1(T, sr(lic.paid), sr(lic.got), pct(lic.irr)),
    t.talk.p2(S.infl, sr(lic.got), sr(lic.real)),
    t.talk.p3(S.ret, how, sr(mf.total), sr(Math.abs(diff)), diff >= 0),
    t.talk.p4(sr(pure.netLeft), T),
    t.talk.p5(S.ret),
  ];

  const pensY = Math.max(L.swpYears(S), payN, 10);
  const pens = L.annuityPay(S, pure.netLeft, pensY);

  /* ---- PDF cover ---- */
  const cv = t.cover;
  const cover: [string, string][] = [
    [cv.plan, S.plan || cv.notNamed],
    [cv.premium, `${inr(S.prem)} / ${t.freqs[S.freq][0]}`],
    [cv.annual, inr(L.annualPremium(S))],
    [cv.ppt, S.freq === "single" ? t.freqs.single[0] : yw(Math.round(L.pptOf(S)))],
  ];
  if (S.wait > 0) cover.push([cv.wait, yw(Math.round(S.wait))]);
  if (payN > 0) cover.push([cv.yearly, inr(S.yr)], [cv.payYears, yw(payN)]);
  if (S.pay !== "yearly" && S.lump > 0) cover.push([cv.lump, `${inr(S.lump)} (${cv.yrShort} ${L.lumpYear(S)})`]);
  cover.push([cv.total, yw(T)]);
  if (S.gst) cover.push([cv.gst, cv.gstIn]);
  cover.push([cv.mfRet, `${S.ret}% / ${S.retHi}%`]);
  if (S.swp === "custom") {
    cover.push(
      [cv.mfWd, t.swpfs[S.swpFreq][0]],
      [cv.waitSip, yw(Math.round(S.swpWait))],
      [cv.wdYears, `${yw(L.swpYears(S))} (${cv.yrShort} ${L.swpStartYear(S) + 1}–${L.swpEndYear(S)})`],
      [cv.each, sr(mf.perWd) + (S.swpAuto ? cv.auto : "")],
    );
  } else cover.push([cv.mfWd, S.swp === "match" ? cv.mirror : cv.nothing]);
  if (L.swpYears(S) > 0 || payN > 0) cover.push([cv.retWd, `${S.retWd}%`]);
  cover.push([cv.infl, `${S.infl}%`]);
  if (S.term > 0) cover.push([cv.term, inr(S.term) + cv.perYr]);
  cover.push([cv.polIrr, pct(lic.irr)], [cv.mfIrr, pct(mf.irr)]);
  const file = "InvestKaro_PolicyVsMF";
  /* one line describing the inputs, for the enquiry form (brief D-11) */
  const summary = cover.map(([k, v]) => `${k}: ${v}`).join(" · ");

  /* ---- step 5 detail ---- */
  let swpDetail: React.ReactNode;
  if (S.swp === "custom") {
    swpDetail = (
      <div className="mt-3 grid gap-3">
        <Tiles items={L.SWPFS.map((id) => ({ id, t: t.swpfs[id][0], d: t.swpfs[id][1] }))} value={S.swpFreq} onPick={(id) => set({ swpFreq: id })} />
        <div className="grid gap-3 md:grid-cols-2 md:items-start">
        {field("swpWait", t.swpWait, t.swpWaitSub(L.swpStartYear(S) + 1), 0, 40, 1, "yr", [0, 2, 5, 8, 10])}
        {field("swpN", t.swpN, t.swpNSub(L.swpStartYear(S) + 1, L.swpEndYear(S)), 1, 50, 1, "yr", [10, 15, 20, 25, 30])}
        <Check label={t.swpAuto} sub={t.swpAutoSub} checked={S.swpAuto} onChange={(v) => set({ swpAuto: v })} />
        {!S.swpAuto &&
          field(
            "swpAmt",
            S.swpFreq === "monthly" ? t.swpAmtM : t.swpAmtY,
            t.swpAmtSub,
            1000,
            10000000,
            1000,
            "money",
            S.swpFreq === "monthly" ? [10000, 25000, 50000, 100000] : [100000, 200000, 500000, 1000000],
          )}
        </div>
      </div>
    );
  } else {
    const note =
      S.swp === "match"
        ? payN > 0
          ? t.matchYearly(inr(S.yr), first, first + payN - 1, S.pay === "both" ? t.matchExtra(sr(S.lump), L.lumpYear(S)) : "")
          : t.matchLump(L.lumpYear(S), sr(S.lump))
        : t.noneNote(T);
    swpDetail = <p className="mt-3 rounded-[14px] bg-wash p-3.5 text-[13.5px] leading-relaxed text-navy/75">{note}</p>;
  }

  const perM = S.swpFreq === "monthly";

  const base = `/${lang}/calculators/mf-vs-traditional`;
  if (page === "form")
    return (
      <FormCard href={`${base}/results`} label={c.see} note={c.seeNote}>

      <Step n={1} title={t.s1} hint={t.s1h}>
        <div className="grid gap-3 md:grid-cols-2 md:items-start">
          <div className="rounded-[14px] border border-line bg-white p-4">
            <label htmlFor="plan-name" className="block text-[14px] font-semibold text-navy">
              {t.planName}
              <span className="mt-0.5 block text-[12.5px] font-normal text-navy/55">{t.planSub}</span>
            </label>
            <input
              id="plan-name"
              type="text"
              value={S.plan}
              placeholder={t.planPh}
              onChange={(e) => set({ plan: e.target.value })}
              className="mt-2.5 h-11 w-full rounded-[12px] bg-wash px-3 text-[16px] font-semibold text-navy outline-none ring-1 ring-transparent focus:bg-white focus:ring-forest/40"
            />
          </div>
          <div className="md:row-span-2">{field("docIrr", t.docIrr, t.docIrrSub, 0, 15, 0.1, "pct", [0, 4.5, 5.5, 6.5])}</div>
          <div className="grid gap-2">
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileRef.current?.click()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), fileRef.current?.click())}
            onDragEnter={(e) => (e.preventDefault(), setOver(true))}
            onDragOver={(e) => (e.preventDefault(), setOver(true))}
            onDragLeave={(e) => (e.preventDefault(), setOver(false))}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              load(e.dataTransfer.files?.[0]);
            }}
            className={`flex cursor-pointer items-center gap-3 rounded-[14px] border-2 border-dashed p-4 transition-colors ${over ? "border-forest bg-moss" : "border-line bg-white hover:border-forest/50"}`}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-moss text-forest">
              <ImageSquare size={22} weight="duotone" />
            </span>
            <span>
              <span className="block text-[14px] font-semibold text-navy">{t.dropT}</span>
              <span className="mt-0.5 block text-[12.5px] text-navy/55">{t.dropS}</span>
            </span>
            <input ref={fileRef} type="file" accept="image/*,application/pdf,.pdf" className="hidden" onChange={(e) => load(e.target.files?.[0])} />
          </div>
          {busy && (
            <p role="status" className="text-[12.5px] font-semibold text-forest">
              {t.pdfBusy}
            </p>
          )}
          {err && (
            <p role="alert" className="text-[12.5px] font-semibold text-risk">
              {t.pdfErr}
            </p>
          )}
          <p className="text-[12.5px] text-navy/50">{t.privacyNote}</p>
          </div>
          {shot && (
            <div className="rounded-[14px] border border-line bg-white p-3 md:col-span-2">
              <div className="mb-2 flex items-center gap-2 text-[12.5px] font-semibold text-navy/60">
                <span className="min-w-0 flex-1 truncate">{t.shotCap}</span>
                <button
                  type="button"
                  onClick={() => {
                    setShot(null);
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-risk ring-1 ring-risk/30 hover:bg-risk hover:text-white"
                >
                  <Trash size={14} weight="bold" />
                  {t.remove}
                </button>
              </div>
              {shot.total > shot.pages.length && <p className="mb-2 text-[12.5px] text-navy/60">{t.pdfCap(shot.pages.length, shot.total)}</p>}
              <div className={shot.pages.length > 1 ? "grid max-h-[520px] gap-3 overflow-y-auto sm:grid-cols-2" : ""}>
                {shot.pages.map((src, i) => (
                  <figure key={i} className="min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={shot.pages.length > 1 ? `${t.shotCap}, ${t.pageN(i + 1, shot.pages.length)}` : t.shotCap} className="w-full rounded-[10px] border border-line" />
                    {shot.pages.length > 1 && <figcaption className="mt-1 text-center text-[12px] text-navy/55">{t.pageN(i + 1, shot.pages.length)}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>
      </Step>

      <Step n={2} title={t.s2} hint={t.s2h}>
        <Tiles items={L.FREQS.map((f) => ({ id: f.id, t: t.freqs[f.id][0], d: t.freqs[f.id][1] }))} value={S.freq} onPick={(id) => set({ freq: id })} min={120} />
        <div className="mt-3 grid gap-3 md:grid-cols-2 md:items-start">
          {once
            ? field("prem", t.premOnceLabel, t.premOnce, 1000, 100000000, 1000, "money", qk)
            : field("prem", t.prem, t.premSub(inr(L.annualPremium(S))), 50, 2000000, 50, "money", qk)}
          {!once && field("ppt", t.ppt, "", 1, 40, 1, "yr", [5, 10, 12, 15, 20])}
          {field("wait", once ? t.waitOnce : t.wait, t.waitSub, 0, 40, 1, "yr", [0, 3, 5, 8, 10])}
          <Check label={t.gst} sub={t.gstSub} checked={S.gst} onChange={(v) => set({ gst: v })} />
        </div>
      </Step>

      <Step n={3} title={t.s3} hint={t.s3h}>
        <Tiles items={L.PAYS.map((id) => ({ id, t: t.pays[id][0], d: t.pays[id][1] }))} value={S.pay} onPick={(id) => set({ pay: id })} min={120} />
        <div className="mt-3 grid gap-3 md:grid-cols-2 md:items-start">
          {S.pay !== "lump" && field("yr", t.yr, t.yrSub(first), 1000, 5000000, 1000, "money", [50000, 100000, 200000, 500000])}
          {S.pay !== "lump" && field("yrN", t.yrN, "", 1, 50, 1, "yr", [5, 10, 20, 25, 30])}
          {S.pay !== "yearly" && field("lump", t.lump, "", 0, 100000000, 10000, "money", [500000, 1000000, 2500000, 5000000, 10000000])}
          {S.pay !== "yearly" && field("lumpYr", t.lumpYr, t.lumpYrSub(L.lumpYear(S)), 0, 80, 1, "yr", [0])}
        </div>
      </Step>

      <Step n={4} title={t.s4} hint={t.s4h}>
        <div className="grid gap-3 md:grid-cols-2 md:items-start">
          {field("ret", t.ret, t.retSub, 6, 20, 0.5, "pct", [10, 12, 14])}
          {field("retHi", t.retHi, t.retHiSub, 8, 24, 0.5, "pct", [14, 15, 16])}
          {field("retWd", t.retWd, t.retWdSub, 5, 14, 0.5, "pct", [8, 9, 10])}
          {field("infl", t.infl, t.inflSub, 3, 10, 0.5, "pct", [5, 6, 7])}
          {field("term", t.term, t.termSub, 0, 200000, 1000, "money", [0, 10000, 15000, 25000])}
          <Check label={t.ltcg} sub={t.ltcgSub} checked={S.ltcg} onChange={(v) => set({ ltcg: v })} />
        </div>
        {(S.ret > L.WARN_ABOVE || S.retHi > 18) && (
          <Warn>
            <Rich text={t.warn} />
          </Warn>
        )}
      </Step>

      <Step n={5} title={t.s5} hint={t.s5h}>
        <Tiles
          items={L.SWPS.map((id) => ({ id, t: t.swps[id][0], d: t.swps[id][1] }))}
          value={S.swp}
          min={120}
          onPick={(id) =>
            set(
              id === "custom" && !S.swpTouched
                ? { swp: id, swpWait: Math.round(S.wait), swpN: Math.max(1, payN || 20), swpTouched: true }
                : { swp: id },
            )
          }
        />
        {swpDetail}
      </Step>
    
      </FormCard>
    );
  if (!ready) return <div className="min-h-[70vh]" aria-busy="true" />;

  return (
    <div className="mx-auto max-w-[1100px]">
      {/* ---------- results ---------- */}
      <div id="results" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <ReportCover lang={lang} title={t.cover.title} rows={cover} />

        <div className="no-print flex flex-wrap items-end justify-between gap-3 max-md:hidden">
          <EditInputs href={base} label={c.edit} />
          <div className="flex gap-2 text-[12.5px] font-semibold">
            <span className="rounded-full bg-navy/[0.07] px-3 py-1 text-navy">A · {t.pol}</span>
            <span className="rounded-full bg-moss px-3 py-1 text-forest">B · {t.mf}</span>
          </div>
        </div>

        <div className="max-md:hidden">
          <ActionBar lang={lang} title={t.pageTitle} file={file} calc="compare" summary={summary} />
        </div>

        {/* headline cards (brief E-02) */}
        <div className="grid gap-2.5 md:grid-cols-2">
          <div className="grid content-start gap-2.5 rounded-[24px] border border-navy/15 bg-white p-3">
            <div className="px-2 pt-1 text-[13px] font-bold text-navy">
              {t.A} · {S.plan || t.pol}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Stat k={t.cPaid} v={sr(lic.paid)} s={t.cPaidSub(yw(Math.round(L.pptOf(S))), S.gst)} tone="a" />
              <Stat k={t.cGot} v={sr(lic.got)} s={t.cGotSub} tone="a" />
              <Stat k={t.cIrr} v={pct(lic.irr)} s={S.docIrr > 0 ? t.cIrrDoc(S.docIrr) : t.cIrrOwn} tone="a" />
              <Stat k={t.cReal} v={sr(lic.real)} s={t.cRealSub(S.infl)} tone="a" />
            </div>
          </div>
          <div className="grid content-start gap-2.5 rounded-[24px] border border-forest/25 bg-moss/50 p-3">
            <div className="px-2 pt-1 text-[13px] font-bold text-forest">
              {t.B} · {t.mf}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Stat k={t.cPaid} v={sr(lic.paid + mf.extra)} s={t.cPaidSub(yw(Math.round(L.pptOf(S))), S.gst)} tone="b" />
              <Stat k={t.cMfGot} v={sr(mf.total)} s={t.cMfGotSub} tone="b" />
              <Stat k={t.cMfIrr} v={pct(mf.irr)} s={t.cMfIrrSub(S.ret)} tone="b" />
              <Stat k={t.cReal} v={sr(mf.real)} s={t.cRealSub(S.infl)} tone="b" />
              <div className="col-span-2">
                <Stat k={t.cDiff} v={`${diff >= 0 ? "+" : ""}${sr(diff)}`} s={t.cDiffSub} tone={diff >= 0 ? "b" : "warn"} />
              </div>
            </div>
          </div>
        </div>


        {mf.short > 0 && (
          <Panel title={t.ranOut} tone="risk">
            <p className="text-[14px] text-navy/75">{t.ranOutTxt(sr(mf.short))}</p>
          </Panel>
        )}

        {S.swp === "custom" && L.swpYears(S) > 0 && (
          <Panel title={t.planTitle} sub={t.planTxt(Math.round(L.pptOf(S)), Math.round(S.swpWait), perM, L.swpStartYear(S) + 1, L.swpEndYear(S))} tone="moss">
            <StatGrid>
              <Stat k={t.each(perM, S.ret)} v={sr(aLo)} s={S.swpAuto ? t.eachAuto : t.eachSet} tone="b" />
              <Stat k={t.each(perM, S.retHi)} v={sr(aHi)} s={t.eachHi} tone="b" />
              <Stat k={t.drawn} v={sr(mf.inHand)} s={t.drawnSub(L.swpYears(S))} tone="b" />
              <Stat k={t.leftEnd} v={sr(mf.netLeft)} s={t.leftEndSub(T)} />
            </StatGrid>
            {payN > 0 && <p className="mt-3 text-[13.5px] text-navy/65">{t.forCmp(inr(S.yr), payN)}</p>}
          </Panel>
        )}

        {/* ledger (brief E-02, E-08) */}
        <Panel title={t.sideTitle} sub={t.sideSub(T)} icon={<Scales size={20} weight="duotone" />}>
          <div className="table-scroll overflow-x-auto rounded-[14px] border border-line">
            <table className="w-full min-w-[520px] border-collapse text-[13.5px] tabular">
              <thead>
                <tr className="bg-navy text-[12.5px] text-white">
                  <th className="px-3 py-2.5 text-left font-semibold">{t.thWhat}</th>
                  <th className="px-3 py-2.5 text-right font-semibold">
                    {t.A} · {t.pol}
                  </th>
                  <th className="px-3 py-2.5 text-right font-semibold">B @ {S.ret}%</th>
                  <th className="px-3 py-2.5 text-right font-semibold">B @ {S.retHi}%</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((r) => (
                  <tr key={r[0]} className="border-t border-line">
                    <td className="bg-wash px-3 py-2.5 font-semibold text-navy">{r[0]}</td>
                    <td className="px-3 py-2.5 text-right">{r[1]}</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-forest">{r[2]}</td>
                    <td className="px-3 py-2.5 text-right text-forest">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title={t.barsTitle} sub={t.barsSub} icon={<Coins size={20} weight="duotone" />}>
          <HBars
            lang={lang}
            items={[
              { l: `${t.A} · ${t.pol}`, v: lic.got, c: C.pol },
              { l: `B @ ${S.ret}%`, v: mf.total, c: C.mf },
              { l: `B @ ${S.retHi}%`, v: mfH.total, c: C.mf2 },
            ]}
          />
          <div className="my-4 border-t border-line" />
          <HBars
            lang={lang}
            items={[
              { l: `${t.A} · ${t.today}`, v: lic.real, c: C.pol },
              { l: `B @ ${S.ret}% · ${t.today}`, v: mf.real, c: C.mf },
              { l: `B @ ${S.retHi}% · ${t.today}`, v: mfH.real, c: C.mf2 },
            ]}
          />
        </Panel>

        <Panel title={t.irrTitle} sub={t.irrSub} icon={<Percent size={20} weight="duotone" />}>
          <IrrBars
            infl={S.infl}
            inflLabel={t.inflL}
            rows={[
              { l: `${t.A} · ${t.pol}`, v: lic.irr || 0, c: C.pol },
              ...(S.docIrr > 0 ? [{ l: t.docL, v: S.docIrr, c: C.fd }] : []),
              { l: `B @ ${S.ret}% (${t.postTax})`, v: mf.irr || 0, c: C.mf },
              { l: `B @ ${S.retHi}% (${t.postTax})`, v: mfH.irr || 0, c: C.mf2 },
            ]}
          />
        </Panel>

        <Panel title={t.lineTitle} sub={t.lineSub} icon={<ChartLineUp size={20} weight="duotone" />}>
          <MoneyLines T={T} fund={sMf} policy={sPol} prem={sPrem} lang={lang} />
          <Legend
            items={[
              { c: C.mf, l: t.lgMf },
              { c: C.pol, l: t.lgPol },
              { c: C.inv, l: t.lgPrem, dash: true },
            ]}
          />
        </Panel>

        {/* optional bad / normal / good market view, closed by default (brief E-03) */}
        <Panel>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center gap-3 font-display text-[1.1rem] font-semibold text-navy">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-forest ring-1 ring-line">
                <ChartLineUp size={20} weight="duotone" />
              </span>
              <span className="min-w-0">
                {t.scTitle}
                <span className="mt-0.5 block font-sans text-[13px] font-normal text-navy/60">{t.scOpen}</span>
              </span>
              <span className="no-print ml-auto text-2xl text-navy/40 transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="mt-4 grid gap-4">
              <p className="text-[14px] leading-relaxed text-navy/65">{t.scSub}</p>
              <div className="no-print grid grid-cols-3 gap-2.5">
                {(
                  [
                    ["retBad", "bad"],
                    ["ret", "normal"],
                    ["retHi", "good"],
                  ] as const
                ).map(([key, name]) => (
                  <label key={key} className="grid min-w-0 gap-1 text-[12.5px] font-semibold text-navy/65">
                    <span className="truncate">{t.scNames[name]}</span>
                    <span className="flex items-center gap-1.5">
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={30}
                        step={0.5}
                        value={S[key]}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (Number.isFinite(v)) set({ [key]: Math.max(0, Math.min(30, v)) } as Partial<L.PolicyState>);
                        }}
                        className="h-10 w-full min-w-0 rounded-[10px] bg-wash px-2.5 text-[16px] font-semibold text-navy outline-none ring-1 ring-line focus:bg-white focus:ring-forest/50 tabular"
                      />
                      <span className="shrink-0 font-normal text-navy/50">{t.scRet}</span>
                    </span>
                  </label>
                ))}
              </div>
              <Lines
                T={T}
                lang={lang}
                series={[
                  { l: `${t.A} · ${t.lgPol}`, c: C.pol, v: sPol },
                  ...paths.map((p) => ({ l: `${t.scNames[p.key]} ${p.ret}%`, c: pathColor[p.key], v: [0, ...Array.from({ length: T }, (_, k) => p.rows[k]?.bal ?? 0)] })),
                ]}
              />
              <Legend
                items={[
                  { c: C.pol, l: t.lgPol },
                  ...paths.map((p) => ({ c: pathColor[p.key], l: `B · ${t.scNames[p.key]} ${p.ret}%` })),
                ]}
              />
              <div className="table-scroll overflow-x-auto rounded-[14px] border border-line">
                <table className="w-full min-w-[520px] border-collapse text-[13px] tabular">
                  <thead>
                    <tr className="bg-navy text-[12px] text-white">
                      <th className="px-3 py-2.5 text-left font-semibold">{t.thWhat}</th>
                      <th className="px-3 py-2.5 text-right font-semibold">
                        {t.A} · {t.pol}
                      </th>
                      {paths.map((p) => (
                        <th key={p.key} className="px-3 py-2.5 text-right font-semibold">
                          B · {t.scNames[p.key]} {p.ret}%
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(
                      [
                        [t.rOut, inr(lic.paid), ...paths.map((p) => inr(lic.paid + p.extra))],
                        [t.rIn, inr(lic.got), ...paths.map((p) => inr(p.total))],
                        [t.rReal(S.infl), inr(lic.real), ...paths.map((p) => inr(p.real))],
                        [t.rIrr, pct(lic.irr), ...paths.map((p) => pct(p.irr))],
                        ...(paths.some((p) => p.short > 0) ? [[t.rShort, inr(0), ...paths.map((p) => inr(p.short))]] : []),
                      ] as string[][]
                    ).map((r) => (
                      <tr key={r[0]} className="border-t border-line">
                        <td className="bg-wash px-3 py-2.5 font-semibold text-navy">{r[0]}</td>
                        {r.slice(1).map((v, i) => (
                          <td key={i} className={`px-3 py-2.5 text-right ${i === 2 ? "font-semibold text-forest" : i > 0 ? "text-forest" : ""}`}>
                            {v}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {S.swp === "custom" && L.swpYears(S) > 0 && <p className="text-[13px] text-navy/65">{t.scSame(sr(aLo))}</p>}
              <p className="text-[13px] leading-relaxed text-navy/60">{t.scNote}</p>
            </div>
          </details>
        </Panel>

        <Panel title={t.pureTitle} sub={t.pureSub(T)} tone="moss">
          <StatGrid>
            <Stat k={`B @ ${S.ret}%`} v={sr(pure.netLeft)} s={t.afterTax} tone="b" />
            <Stat k={`B @ ${S.retHi}%`} v={sr(pureH.netLeft)} s={t.afterTax} tone="b" />
            <Stat k={t.polTotal} v={sr(lic.got)} s={t.taxFree} tone="a" />
            <Stat k={t.yearly} v={sr(pens)} s={t.yearlySub(pensY, S.retWd)} />
          </StatGrid>
        </Panel>

        {/* neutral two-column note (brief E-05, E-08) */}
        <div className="avoid-break grid gap-4 md:grid-cols-2">
          {[
            { h: `${t.A} · ${t.givesA}`, list: t.listA, dot: "bg-navy", ring: "border-navy/20" },
            { h: `${t.B} · ${t.givesB}`, list: t.listB(S.ret), dot: "bg-forest", ring: "border-forest/30" },
          ].map((col) => (
            <div key={col.h} className={`rounded-[24px] border bg-white p-5 md:p-6 ${col.ring}`}>
              <h4 className="border-b border-line pb-3 font-display text-[1.05rem] font-semibold text-navy">{col.h}</h4>
              <ul className="mt-3 grid gap-2.5 text-[14px] leading-relaxed text-navy/80">
                {col.list.map((li) => (
                  <li key={li} className="flex gap-2.5">
                    <span className={`mt-[9px] size-2 shrink-0 rounded-full ${col.dot}`} />
                    {li}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Panel title={t.talkTitle} tone="amber" icon={<ChatsCircle size={20} weight="duotone" />}>
          <div className="grid gap-2.5 text-[15.5px] leading-[1.85] text-navy">
            {talk.map((p, i) => (
              <p key={i}>
                <Rich text={p} hl />
              </p>
            ))}
          </div>
        </Panel>

        <Panel>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center gap-3 font-display text-[1.1rem] font-semibold text-navy">
              <span className="grid size-10 place-items-center rounded-full bg-white text-forest ring-1 ring-line">
                <Table size={20} weight="duotone" />
              </span>
              {t.tblOpen}
              <span className="no-print ml-auto text-2xl text-navy/40 transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="table-scroll mt-4 max-h-[420px] overflow-auto rounded-[14px] border border-line">
              <table className="w-full min-w-[640px] border-collapse text-[12.5px] tabular">
                <thead>
                  <tr className="sticky top-0 bg-navy text-[11.5px] text-white">
                    {[t.tYr, t.tPrem, t.tPolPays, t.tPolCum, t.tInto, t.tOut, t.tVal].map((h, i) => (
                      <th key={h} className={`px-2.5 py-2.5 font-semibold ${i ? "text-right" : "text-left"}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const cums = mf.rows.reduce<number[]>((acc, r) => [...acc, (acc.at(-1) ?? 0) + (byYear[r.y] || 0)], []);
                    return mf.rows.map((r, i) => {
                      const lp = byYear[r.y] || 0;
                      const cum = cums[i];
                      const dash = <span className="text-navy/30">·</span>;
                      return (
                        <tr key={r.y} className={`border-t border-line ${lp > 0 ? "bg-[#fff8e8]" : "bg-white"}`}>
                          <td className="px-2.5 py-2 font-semibold">{r.y}</td>
                          <td className="px-2.5 py-2 text-right">{premY[r.y] ? inr(premY[r.y]) : dash}</td>
                          <td className="px-2.5 py-2 text-right">{lp ? inr(lp) : dash}</td>
                          <td className="px-2.5 py-2 text-right">{cum ? inr(cum) : dash}</td>
                          <td className="px-2.5 py-2 text-right">{r.inv ? inr(r.inv) : dash}</td>
                          <td className="px-2.5 py-2 text-right">{r.wd ? inr(r.wd) : dash}</td>
                          <td className="px-2.5 py-2 text-right font-semibold text-forest">{inr(r.bal)}</td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
          </details>
        </Panel>

        <ActionBar lang={lang} title={t.pageTitle} file={file} calc="compare" summary={summary} />
        {/* Phones get the buttons only here, after the results. */}
        <div className="no-print md:hidden">
          <EditInputs href={base} label={c.edit} />
        </div>

        <div className="avoid-break grid gap-2.5 border-t border-line pt-5 text-[12.5px] leading-relaxed text-navy/60">
          <p>
            <Rich text={t.footA} />
          </p>
          <p>
            <Rich text={t.footB(S.ret)} />
          </p>
          <p>{t.footC}</p>
          <p>
            <b className="font-semibold text-navy">{c.by}</b> · {c.amfi}
          </p>
        </div>

        {/* annexure page in the PDF (brief E-06, F-03 item 10) */}
        {shot &&
          shot.pages.map((src, i) => (
            <div key={i} className="print-only annexure">
              <div className="mb-2 text-[12px] font-semibold text-navy/60">
                {t.shotAnnex} · {shot.name}
                {shot.pages.length > 1 ? ` · ${t.pageN(i + 1, shot.pages.length)}` : ""}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="mx-auto max-h-[230mm] w-auto max-w-full border border-line" />
            </div>
          ))}
      </div>
      <PrintFooter lang={lang} />
    </div>
  );
}
