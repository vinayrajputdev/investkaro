"use client";

import { useState, type ReactNode } from "react";
import { ChartLineUp, ChatsCircle, Coins, Info, Percent, Scales, Table, TrendUp } from "@phosphor-icons/react";
import type { Locale } from "@/i18n";
import { fixedText } from "@/i18n/calc-fixed";
import { commonText } from "@/i18n/calc-common";
import { inr, pct, shortR } from "@/lib/fmt";
import { MF } from "@/lib/assumptions";
import * as F from "@/lib/fixed";
import { ActionBar, EditInputs, Field, FormCard, Legend, Panel, PrintFooter, ReportCover, Rich, Stat, StatGrid, Step, Tiles, Warn, usePersisted, useShareableUrl, useWidth } from "./kit";
import { C, HBars, IrrBars } from "./charts";

/* Option A colours in the multi-compare (brief BR-04: fund green, traditional navy/grey). */
const PROD_C: Record<F.Prod, string> = {
  fd: C.pol,
  rd: C.pol,
  poRd: C.inv,
  ppf: "#6b4fa0",
  nsc: C.inv,
  kvp: C.inv,
  scss: C.inv,
  mis: C.inv,
  gold: C.amber,
  sav: C.fd,
};
const NUM = "var(--font-archivo), sans-serif";

/** Value lines over months, with a hover readout. */
function Lines({ xs, series, lang, label }: { xs: number[]; series: { l: string; c: string; v: number[]; dash?: boolean }[]; lang: Locale; label: (m: number) => string }) {
  const [ref, W] = useWidth<HTMLDivElement>(640);
  const [hover, setHover] = useState<number | null>(null);
  const H = W < 500 ? 230 : 270,
    pl = W < 500 ? 46 : 70,
    pr = 10,
    pt = 12,
    pb = 26;
  const cw = W - pl - pr,
    ch = H - pt - pb;
  const end = xs[xs.length - 1] || 1;
  let max = 0;
  series.forEach((s) => s.v.forEach((v) => (max = Math.max(max, v))));
  if (max <= 0) max = 1;
  const X = (m: number) => pl + (m / end) * cw;
  const Y = (v: number) => pt + ch - (v / max) * ch;
  const path = (arr: number[]) => arr.map((v, j) => `${j ? "L" : "M"}${X(xs[j]).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ");
  const years = Math.floor(end / 12);
  const stepY = years > 24 ? 5 : years > 12 ? 3 : years > 6 ? 2 : 1;
  const ticks = Array.from({ length: Math.floor(years / stepY) + 1 }, (_, i) => i * stepY);
  const axis = (v: number) => shortR(v, lang).replace("₹", "").replace(" lakh", "L").replace(" crore", "Cr").replace(" लाख", "L").replace(" करोड़", "Cr");
  return (
    <div ref={ref} className="relative">
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        className="block overflow-visible"
        onPointerMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const m = (((e.clientX - r.left) / r.width) * W - pl) / cw * end;
          let best = 0;
          xs.forEach((x, j) => Math.abs(x - m) < Math.abs(xs[best] - m) && (best = j));
          setHover(best);
        }}
        onPointerLeave={() => setHover(null)}
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const gv = (max * i) / 4,
            gy = Y(gv);
          return (
            <g key={i}>
              <line x1={pl} y1={gy} x2={W - pr} y2={gy} stroke={C.grid} />
              <text x={pl - 6} y={gy + 4} textAnchor="end" fontSize={11} fill={C.mute} fontFamily={NUM}>
                {axis(gv)}
              </text>
            </g>
          );
        })}
        {ticks.map((k) => (
          <text key={k} x={X(k * 12)} y={H - 8} textAnchor="middle" fontSize={11} fill={C.mute} fontFamily={NUM}>
            {k}
          </text>
        ))}
        {series.map((s) => (
          <path key={s.l} d={path(s.v)} fill="none" stroke={s.c} strokeWidth={s.dash ? 2 : 3} strokeDasharray={s.dash ? "5 4" : undefined} strokeLinejoin="round" />
        ))}
        {hover !== null && (
          <g className="no-print">
            <line x1={X(xs[hover])} y1={pt} x2={X(xs[hover])} y2={pt + ch} stroke={C.pol} strokeOpacity={0.25} />
            {series.map((s) => (
              <circle key={s.l} cx={X(xs[hover])} cy={Y(s.v[hover])} r={4} fill={s.c} stroke="#fff" strokeWidth={2} />
            ))}
          </g>
        )}
      </svg>
      {hover !== null && (
        <div
          className="no-print pointer-events-none absolute top-2 max-w-[220px] rounded-[12px] border border-line bg-white px-3 py-2 text-[12px] shadow-[0_14px_30px_-18px_rgb(20_33_61/0.5)] tabular"
          style={{ left: Math.min(Math.max(X(xs[hover]) + 10, 0), W - 220) }}
        >
          <div className="font-semibold text-navy">{label(xs[hover])}</div>
          {series.map((s) => (
            <div key={s.l} className="flex justify-between gap-3">
              <span className="truncate" style={{ color: s.c }}>
                {s.l}
              </span>
              <b className="font-semibold text-navy">{shortR(s.v[hover], lang)}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Two-column neutral note (brief E-08). */
function Notes({ cols }: { cols: { h: string; list: string[]; dot: string; ring: string }[] }) {
  return (
    <div className="avoid-break grid gap-4 md:grid-cols-2">
      {cols.map((col) => (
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
  );
}

function Talk({ title, lines }: { title: string; lines: string[] }) {
  return (
    <Panel title={title} tone="amber" icon={<ChatsCircle size={20} weight="duotone" />}>
      <div className="grid gap-2.5 text-[15.5px] leading-[1.85] text-navy">
        {lines.map((p, i) => (
          <p key={i}>
            <Rich text={p} hl />
          </p>
        ))}
      </div>
    </Panel>
  );
}

function YearTable({ title, head, rows }: { title: string; head: string[]; rows: { k: number; hl?: boolean; cells: ReactNode[] }[] }) {
  return (
    <Panel>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 font-display text-[1.1rem] font-semibold text-navy">
          <span className="grid size-10 place-items-center rounded-full bg-white text-forest ring-1 ring-line">
            <Table size={20} weight="duotone" />
          </span>
          {title}
          <span className="no-print ml-auto text-2xl text-navy/40 transition-transform group-open:rotate-45">+</span>
        </summary>
        <div className="table-scroll mt-4 max-h-[420px] overflow-auto rounded-[14px] border border-line">
          <table className="w-full min-w-[640px] border-collapse text-[12.5px] tabular">
            <thead>
              <tr className="sticky top-0 bg-navy text-[11.5px] text-white">
                {head.map((h, i) => (
                  <th key={h + i} className={`px-2.5 py-2.5 font-semibold ${i ? "text-right" : "text-left"}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.k} className={`border-t border-line ${r.hl ? "bg-[#fff8e8]" : "bg-white"}`}>
                  {r.cells.map((cell, i) => (
                    <td key={i} className={`px-2.5 py-2 ${i ? "text-right" : "font-semibold"}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Panel>
  );
}

/** Running "value held + income already paid" for each year-end row. */
/* Point 0 is "today", just after the first deposit (`start`) goes in. */
function valueLine(side: F.Side, start = 0) {
  let cum = 0;
  return [start, ...side.rows.map((r) => ((cum += r.pay), r.bal + cum))];
}
function paidLine(side: F.Side, start = 0) {
  let cum = 0;
  return [start, ...side.rows.map((r) => (cum += r.inv))];
}

export default function FixedCompare({ lang, page }: { lang: Locale; page: "form" | "results" }) {
  const t = fixedText[lang];
  const c = commonText[lang];
  const [S, set, ready] = usePersisted<F.FixedState>("ik-fixed", F.FIXED_DEFAULTS);
  useShareableUrl(S, ready && page === "results");
  const sr = (v: number) => shortR(v, lang);
  const yr = t.yrs;
  const isMulti = S.kind === "multi";
  const prod = F.prodOf(S);
  const income = F.paysIncome(prod) && !isMulti;
  const pat = F.pattern(S);
  const N = F.horizonMonths(S);
  const per = (m: number) => t.period(Math.floor(m / 12), m % 12);
  const rowLabel = (m: number) => t.yrShort(Math.floor(m / 12), m % 12);
  const fmtDate = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return `${d} ${t.months[m - 1]} ${y}`;
  };
  const srcLine = (p: F.Prod): ReactNode => {
    const ref: { asOf: string; source: string; href?: string } = F.RATE_REF[p];
    const line = t.src(fmtDate(ref.asOf), ref.source);
    if (!ref.href) return line;
    const host = new URL(ref.href).hostname.replace(/^www\./, "");
    const at = line.indexOf(host);
    if (at < 0) return line;
    return (
      <>
        {line.slice(0, at)}
        <a href={ref.href} target="_blank" rel="noopener" className="font-semibold text-forest underline underline-offset-2">
          {host}
        </a>
        {line.slice(at + host.length)}
      </>
    );
  };
  const freqW = income ? t.every[prod as "scss" | "mis"] : "";

  const field = (key: keyof F.FixedState, label: string, sub: ReactNode, min: number, max: number, step: number, kind: "money" | "pct" | "yr", quick?: number[], extra?: ReactNode) => (
    <Field
      key={key}
      label={label}
      sub={sub || undefined}
      value={S[key] as number}
      onChange={(v) => set({ [key]: v } as Partial<F.FixedState>)}
      min={min}
      max={max}
      step={step}
      kind={kind}
      quick={quick}
      lang={lang}
      yr={yr}
    >
      {extra}
    </Field>
  );
  const rateField = (p: F.Prod) => {
    const ref = F.RATE_REF[p].value;
    const r2 = (x: number) => Math.round(x * 100) / 100;
    const quick = Array.from(new Set([ref, r2(Math.max(0, ref - 0.5)), r2(ref + 0.5)])).sort((a, b) => a - b);
    return field(F.RATE_KEY[p], t.rate[p], srcLine(p), 0, 15, 0.05, "pct", quick);
  };
  const note = (text: string) => <p className="rounded-[14px] bg-wash p-3.5 text-[13.5px] leading-relaxed text-navy/75 md:col-span-2">{<Rich text={text} />}</p>;

  /* ---- money in, in words (plain words, summary, PDF cover) ---- */
  const deps = F.deposits(S);
  const dep0 = deps.filter((d) => d.m === 0).reduce((s, d) => s + d.a, 0);
  const totalIn = deps.reduce((s, d) => s + d.a, 0);
  const each = deps[0]?.a ?? 0;
  const moneyDesc = pat === "monthly" ? `${inr(each)} ${t.perMonth}` : pat === "yearly" ? `${inr(each)} ${t.perYear}` : `${inr(each)} ${t.once}`;
  const inLine = pat === "monthly" ? t.talk.inMonthly(inr(each), per(N), sr(totalIn)) : pat === "yearly" ? t.talk.inYearly(inr(each), per(N), sr(totalIn)) : t.talk.inLump(sr(each), per(N));

  const base = `/${lang}/calculators/mf-vs-fd-rd-ppf`;
  const file = "InvestKaro_MFvsFixed";

  /* ================= form ================= */
  if (page === "form") {
    const money: ReactNode[] = [];
    if (S.kind === "fd" || S.kind === "gold" || S.kind === "sav" || isMulti) {
      money.push(
        <div key="how" className="md:col-span-2">
          <Tiles items={F.HOWS.map((id) => ({ id, t: t.hows[id][0], d: t.hows[id][1] }))} value={S.how} onPick={(id) => set({ how: id })} min={150} />
        </div>,
      );
      money.push(
        S.how === "monthly"
          ? field("monthly", t.monthly, "", 500, 1000000, 500, "money", [2000, 5000, 10000, 25000, 50000])
          : field("lump", t.lump, "", 10000, 100000000, 10000, "money", [100000, 500000, 1000000, 2500000]),
      );
      money.push(field("years", t.years, "", 1, 30, 1, "yr", [3, 5, 10, 15, 20]));
      if (S.kind === "fd" && S.how === "monthly") money.push(<div key="n1" className="md:col-span-2">{note(t.fdMonthlyNote)}</div>);
      if ((S.kind === "fd" || isMulti) && S.years > 10) money.push(<div key="n2" className="md:col-span-2">{note(isMulti ? t.mRenew : t.fdLongNote)}</div>);
      if (isMulti && S.how === "monthly" && !F.ppfFits(S)) money.push(<div key="n3" className="md:col-span-2">{note(t.mPpfOut)}</div>);
    } else if (S.kind === "rd") {
      money.push(
        <div key="src" className="md:col-span-2">
          <Tiles items={F.RDSRCS.map((id) => ({ id, t: t.rdSrcs[id][0], d: t.rdSrcs[id][1] }))} value={S.rdSrc} onPick={(id) => set({ rdSrc: id })} min={150} />
        </div>,
      );
      money.push(field("monthly", t.monthly, "", 100, 1000000, 100, "money", [1000, 2000, 5000, 10000, 25000]));
      money.push(S.rdSrc === "bank" ? field("rdYears", t.rdYears, "", 1, 10, 1, "yr", [1, 2, 3, 5, 10]) : <div key="n4">{note(t.poRdNote)}</div>);
    } else if (S.kind === "ppf") {
      money.push(
        field(
          "yearly",
          t.yearly,
          t.yearlySub,
          F.PPF_MIN,
          F.PPF_MAX,
          500,
          "money",
          [12000, 50000, 100000, 150000],
          S.yearly > F.PPF_MAX ? <Warn>{t.ppfCapped}</Warn> : null,
        ),
      );
      money.push(
        <div key="term" className="grid gap-2">
          <span className="text-[16px] font-semibold text-navy">{t.ppfTerm}</span>
          <Tiles
            items={F.PPF_TERMS.map((y) => {
              const [a, b] = t.ppfTerms(y, F.PPF_TERMS[0]);
              return { id: String(y), t: a, d: b };
            })}
            value={String(S.ppfYears)}
            onPick={(id) => set({ ppfYears: Number(id) })}
            min={130}
          />
        </div>,
      );
      money.push(<div key="n5" className="md:col-span-2">{note(t.ppfNote)}</div>);
    } else {
      const max = S.po === "scss" ? F.SCSS_MAX : S.po === "mis" ? F.MIS_MAX : 0;
      money.push(
        <div key="po" className="md:col-span-2">
          <Tiles items={F.POS.map((id) => ({ id, t: t.pos[id][0], d: t.pos[id][1] }))} value={S.po} onPick={(id) => set({ po: id })} min={150} />
        </div>,
      );
      money.push(
        field(
          "poAmt",
          t.poAmt,
          t.poAmtSub(max ? inr(max) : ""),
          1000,
          max || 10000000,
          1000,
          "money",
          S.po === "scss" ? [500000, 1500000, 3000000] : S.po === "mis" ? [300000, 900000, 1500000] : [100000, 500000, 1000000],
          max && S.poAmt > max ? <Warn>{t.poAmtSub(inr(max))}</Warn> : null,
        ),
      );
      const pn = S.po === "kvp" ? t.poNotes.kvp(per(F.kvpMonths(S.rKvp))) : t.poNotes[S.po];
      money.push(<div key="n6">{note(pn)}</div>);
      if (income) money.push(<div key="n7" className="md:col-span-2">{note(t.incomeNote(freqW))}</div>);
    }

    const prods = isMulti ? F.multiProds(S) : [prod];
    const taxed = prods.some((p) => F.TAX[p] !== "free");

    return (
      <FormCard href={`${base}/results`} label={c.see} note={c.seeNote}>
        <Step n={1} title={t.s1} hint={t.s1h}>
          <Tiles items={F.KINDS.map((id) => ({ id, t: t.kinds[id][0], d: t.kinds[id][1] }))} value={S.kind} onPick={(id) => set({ kind: id })} min={150} />
        </Step>
        <Step n={2} title={t.s2} hint={t.s2h}>
          <div className="grid gap-3 md:grid-cols-2 md:items-start">{money}</div>
        </Step>
        <Step n={3} title={t.s3} hint={t.s3h}>
          <div className="grid gap-3 md:grid-cols-2 md:items-start">
            {prods.map(rateField)}
            {taxed && field("slab", t.slab, t.slabSub, 0, 42.8, 0.1, "pct", [0, 5, 10, 20, 30, 31.2])}
            {prods.includes("ppf") && note(t.ppfFree)}
          </div>
        </Step>
        <Step n={4} title={t.s4} hint={t.s4h}>
          <div className="grid gap-3 md:grid-cols-2 md:items-start">
            {field("ret", t.ret, t.retSub, 1, 25, 0.5, "pct", [10, 12, 14])}
            {income && field("retWd", t.retWd, t.retWdSub, 2, 14, 0.5, "pct", [8, 9, 10])}
            {!isMulti && field("retLo", t.retLo, t.retLoSub, 0, 20, 0.5, "pct", [6, 8, 10])}
            {!isMulti && field("retHi", t.retHi, t.retHiSub, 2, 25, 0.5, "pct", [13, 14, 15])}
            {field("infl", t.infl, t.inflSub, 0, 12, 0.5, "pct", [5, 6, 7])}
          </div>
          {S.ret > MF.warnAbove.value && (
            <Warn>
              <Rich text={t.warn(MF.warnAbove.value)} />
            </Warn>
          )}
        </Step>
      </FormCard>
    );
  }

  if (!ready) return <div className="min-h-[70vh]" aria-busy="true" />;

  /* ================= results: shared frame ================= */
  const frame = (o: { cover: [string, string][]; summary: string; tags: ReactNode; body: ReactNode }) => (
    <div className="mx-auto max-w-[1100px]">
      <div id="results" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <ReportCover lang={lang} title={t.cover.title} rows={o.cover} />

        <div className="no-print flex flex-wrap items-end justify-between gap-3 max-md:hidden">
          <EditInputs href={base} label={c.edit} />
          <div className="flex flex-wrap gap-2 text-[12.5px] font-semibold">
            {o.tags}
            <span className="rounded-full bg-amber/20 px-3 py-1 text-navy">{t.illustrative}</span>
          </div>
        </div>

        <div className="max-md:hidden">
          <ActionBar lang={lang} title={t.pageTitle} file={file} calc="fixed" summary={o.summary} />
        </div>
        <span className="justify-self-start rounded-full bg-amber/20 px-3 py-1 text-[12.5px] font-semibold text-navy md:hidden">{t.illustrative}</span>

        {o.body}

        <ActionBar lang={lang} title={t.pageTitle} file={file} calc="fixed" summary={o.summary} />
        {/* Phones get the buttons only here, after the results. */}
        <div className="no-print md:hidden">
          <EditInputs href={base} label={c.edit} />
        </div>

        <div className="avoid-break grid gap-2.5 border-t border-line pt-5 text-[12.5px] leading-relaxed text-navy/60">
          <p>
            <b className="font-semibold text-navy">{t.illustrative}.</b>
          </p>
          <p>
            <Rich text={t.footMethod} />
          </p>
          <p>
            <Rich text={t.footMf} />
          </p>
          <p>
            <Rich text={t.disclaimer(S.ret)} />
          </p>
          <p>
            <b className="font-semibold text-navy">{c.by}</b> · {c.amfi}
          </p>
        </div>
      </div>
      <PrintFooter lang={lang} />
    </div>
  );

  const rateLine = (p: F.Prod) => {
    const r = F.rateOf(S, p),
      ref = F.RATE_REF[p].value;
    return (
      <li key={p} className="flex gap-2.5">
        <span className="mt-[9px] size-2 shrink-0 rounded-full" style={{ background: PROD_C[p] }} />
        <span>
          <b className="font-semibold text-navy">
            {t.prod[p]}: {r}%
          </b>{" "}
          ({r === ref ? t.refRate : t.yourRate(ref)}) · <span className="text-navy/55">{srcLine(p)}</span>
        </span>
      </li>
    );
  };

  /* ================= results: several options ================= */
  if (isMulti) {
    const M = F.multi(S);
    const opts = [
      { id: "mf", name: t.mf, r: S.ret, side: M.mf, c: C.mf },
      ...M.items.map((x) => ({ id: x.p, name: t.prod[x.p], r: F.rateOf(S, x.p), side: x.side, c: PROD_C[x.p] })),
    ];
    const xs = [0, ...M.mf.rows.map((r) => r.m)];
    const cover: [string, string][] = [
      [t.cover.what, t.vsMany],
      [t.cover.money, moneyDesc],
      [t.cover.period, per(M.months)],
      ...M.items.map((x) => [t.prod[x.p], `${F.rateOf(S, x.p)}% (${fmtDate(F.RATE_REF[x.p].asOf)})`] as [string, string]),
      [t.cover.slab, `${S.slab}%`],
      [t.cover.mfRetOne, `${S.ret}%`],
      [t.cover.infl, `${S.infl}%`],
      ...opts.map((o) => [`${o.name} · ${t.cNet}`, sr(o.side.net)] as [string, string]),
    ];
    const summary = t.summary(t.vsMany, moneyDesc, per(M.months), M.items.map((x) => `${t.prod[x.p]} ${F.rateOf(S, x.p)}%`).join(", "), S.slab, S.ret);
    const talk = [
      inLine,
      t.mTalk.mf(S.ret, sr(M.mf.net), pct(M.mf.irrPost)),
      ...M.items.map((x) => t.mTalk.item(t.prod[x.p], F.rateOf(S, x.p), sr(x.side.net), pct(x.side.irrPost))),
      t.mTalk.end,
    ];
    const body = (
      <>
        <StatGrid>
          {opts.map((o, i) => (
            <Stat key={o.id} k={o.name} v={sr(o.side.net)} s={`${t.cNet} · ${pct(o.side.irrPost)}`} tone={i === 0 ? "b" : "a"} />
          ))}
        </StatGrid>

        <Panel title={t.mTitle} sub={t.mSub(per(M.months))} icon={<Scales size={20} weight="duotone" />}>
          <div className="table-scroll overflow-x-auto rounded-[14px] border border-line">
            <table className="w-full min-w-[720px] border-collapse text-[13px] tabular">
              <thead>
                <tr className="bg-navy text-[12px] text-white">
                  {[t.mThOpt, t.mThRate, t.rPaid, t.rFinal, t.rTax, t.rNet, t.rIrrPost, t.rReal(S.infl)].map((h, i) => (
                    <th key={h} className={`px-3 py-2.5 font-semibold ${i ? "text-right" : "text-left"}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {opts.map((o) => (
                  <tr key={o.id} className="border-t border-line">
                    <td className="bg-wash px-3 py-2.5 font-semibold text-navy">
                      <span className="mr-2 inline-block size-2.5 rounded-full align-middle" style={{ background: o.c }} />
                      {o.name}
                    </td>
                    <td className="px-3 py-2.5 text-right">{o.r}%</td>
                    <td className="px-3 py-2.5 text-right">{inr(o.side.paid)}</td>
                    <td className="px-3 py-2.5 text-right">{inr(o.side.final)}</td>
                    <td className="px-3 py-2.5 text-right">{inr(o.side.tax)}</td>
                    <td className={`px-3 py-2.5 text-right font-semibold ${o.id === "mf" ? "text-forest" : "text-navy"}`}>{inr(o.side.net)}</td>
                    <td className="px-3 py-2.5 text-right">{pct(o.side.irrPost)}</td>
                    <td className="px-3 py-2.5 text-right">{inr(o.side.real)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {S.how === "monthly" && !F.ppfFits(S) && <p className="mt-3 text-[13px] text-navy/60">{t.mPpfOut}</p>}
          {S.years > 5 && <p className="mt-2 text-[13px] text-navy/60">{t.mRenew}</p>}
        </Panel>

        <Panel title={t.mLineTitle} sub={t.mLineSub} icon={<ChartLineUp size={20} weight="duotone" />}>
          <Lines
            xs={xs}
            lang={lang}
            label={(m) => `${t.tYear} ${rowLabel(m)}`}
            series={[
              ...opts.map((o) => ({ l: o.name, c: o.c, v: valueLine(o.side, dep0) })),
              { l: t.lgPaid, c: C.inv, v: paidLine(M.mf, dep0), dash: true },
            ]}
          />
          <Legend items={[...opts.map((o) => ({ c: o.c, l: o.name })), { c: C.inv, l: t.lgPaid, dash: true }]} />
        </Panel>

        <Panel title={t.barsTitle} sub={t.barsSub} icon={<Coins size={20} weight="duotone" />}>
          <HBars lang={lang} items={opts.map((o) => ({ l: `${o.name} · ${o.r}%`, v: o.side.net, c: o.c }))} />
        </Panel>

        <Panel title={t.irrTitle} sub={t.irrSub} icon={<Percent size={20} weight="duotone" />}>
          <IrrBars infl={S.infl} inflLabel={t.inflL} rows={opts.map((o) => ({ l: o.name, v: o.side.irrPost || 0, c: o.c }))} />
        </Panel>

        <Panel title={t.ratesTitle} sub={t.ratesSub} icon={<Info size={20} weight="duotone" />}>
          <ul className="grid gap-2 text-[13.5px] leading-relaxed text-navy/80">
            {M.items.map((x) => rateLine(x.p))}
            <li className="flex gap-2.5">
              <span className="mt-[9px] size-2 shrink-0 rounded-full bg-forest" />
              {t.mfRates(S.retLo, S.ret, S.retHi).split(" (")[0]}
            </li>
            <li className="pl-[18px] text-navy/60">
              {t.slabUsed(S.slab)} · {t.inflUsed(S.infl)}
            </li>
          </ul>
        </Panel>

        <Notes
          cols={[
            { h: `${t.A} · ${M.items.map((x) => t.prod[x.p]).join(", ")}`, list: M.items.map((x) => t.listA[x.p][0]), dot: "bg-navy", ring: "border-navy/20" },
            { h: `${t.B} · ${t.mf}`, list: t.listB(S.ret), dot: "bg-forest", ring: "border-forest/30" },
          ]}
        />

        <Talk title={t.talkTitle} lines={talk} />

        <YearTable
          title={t.tblOpen}
          head={[t.tYear, t.tIn, ...opts.map((o) => o.name)]}
          rows={M.mf.rows.map((r, i) => ({
            k: r.m,
            cells: [rowLabel(r.m), inr(paidLine(M.mf)[i + 1]), ...opts.map((o) => inr(o.side.rows[i]?.bal ?? 0))],
          }))}
        />
      </>
    );
    return frame({
      cover,
      summary,
      tags: (
        <>
          <span className="rounded-full bg-navy/[0.07] px-3 py-1 text-navy">A · {M.items.map((x) => t.prod[x.p]).join(", ")}</span>
          <span className="rounded-full bg-moss px-3 py-1 text-forest">B · {t.mf}</span>
        </>
      ),
      body,
    });
  }

  /* ================= results: one product vs the fund ================= */
  const P = F.pair(S);
  const A = P.a,
    B = P.b;
  const [rLo, rMid, rHi] = P.rates;
  const aName = t.prod[P.prod];
  const aRate = F.rateOf(S, P.prod);
  const free = F.TAX[P.prod] === "free";
  const diff = B.net - A.net;
  const sides = [A, P.lo, B, P.hi];
  const cols = [`${t.A} · ${aName}`, `B @ ${rLo}%`, `B @ ${rMid}%`, `B @ ${rHi}%`];

  const ledger: [string, (s: F.Side) => string][] = [
    [t.rPaid, (s) => inr(s.paid)],
    ...(income ? ([[t.rIncome, (s: F.Side) => inr(s.payouts)]] as [string, (s: F.Side) => string][]) : []),
    [t.rFinal, (s) => inr(s.final)],
    [t.rGot, (s) => inr(s.received)],
    [t.rTax, (s) => inr(s.tax)],
    [t.rNet, (s) => inr(s.net)],
    [t.rIrrPre, (s) => pct(s.irrPre)],
    [t.rIrrPost, (s) => pct(s.irrPost)],
    [t.rReal(S.infl), (s) => inr(s.real)],
  ];

  const sure =
    P.prod === "fd" || P.prod === "rd"
      ? t.sure.fd
      : P.prod === "ppf"
        ? t.sure.ppf
        : P.prod === "gold"
          ? t.sure.gold
          : P.prod === "sav"
            ? t.sure.sav
            : t.sure.gov;
  const talk = [
    inLine,
    t.talk.a(aName, aRate, sr(A.received), sr(A.net), pct(A.irrPost), free) + (income ? t.talk.aIncome(sr(A.payouts), freqW) : ""),
    t.talk.b(S.ret, sr(B.net), pct(B.irrPost)) + (income ? t.talk.bIncome(freqW, rMid) : ""),
    t.talk.paths(rLo, sr(P.lo.net), rHi, sr(P.hi.net)),
    t.talk.diff(sr(Math.abs(diff)), diff >= 0),
    t.talk.real(S.infl, sr(A.real), sr(B.real)),
    t.talk.sure(aName, sure),
  ];

  const cover: [string, string][] = [
    [t.cover.what, t.vs(aName)],
    [t.cover.money, moneyDesc],
    [t.cover.period, per(N)],
    [`${t.cover.rate} · ${aName}`, `${aRate}% (${fmtDate(F.RATE_REF[P.prod].asOf)})`],
  ];
  if (!free) cover.push([t.cover.slab, `${S.slab}%`]);
  cover.push([t.cover.mfRet, `${S.retLo}% / ${S.ret}% / ${S.retHi}%`]);
  if (income) cover.push([t.cover.retWd, `${rMid}%`]);
  cover.push([t.cover.infl, `${S.infl}%`], [t.cover.aNet, sr(A.net)], [t.cover.bNet, sr(B.net)]);
  const summary = t.summary(t.vs(aName), moneyDesc, per(N), `${aName} ${aRate}%`, free ? 0 : S.slab, S.ret);

  const xs = [0, ...A.rows.map((r) => r.m)];

  const body = (
    <>
      {/* headline cards (brief E-02) */}
      <div className="grid gap-2.5 md:grid-cols-2">
        <div className="grid content-start gap-2.5 rounded-[24px] border border-navy/15 bg-white p-3">
          <div className="px-2 pt-1 text-[13px] font-bold text-navy">
            {t.A} · {aName} · {aRate}%
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Stat k={t.cPaid} v={sr(A.paid)} s={per(N)} tone="a" />
            <Stat k={t.cGot} v={sr(A.received)} s={income ? t.cIncome(sr(A.payouts), freqW) : t.cGotSub} tone="a" />
            <Stat k={t.cNet} v={sr(A.net)} s={t.cNetSub} tone="a" />
            <Stat k={t.cIrr} v={pct(A.irrPost)} s={t.cIrrSub} tone="a" />
            <div className="col-span-2">
              <Stat k={t.cReal} v={sr(A.real)} s={t.cRealSub(S.infl)} tone="a" />
            </div>
          </div>
        </div>
        <div className="grid content-start gap-2.5 rounded-[24px] border border-forest/25 bg-moss/50 p-3">
          <div className="px-2 pt-1 text-[13px] font-bold text-forest">
            {t.B} · {t.mf} · {income ? `${S.ret}% → ${rMid}%` : `${S.ret}%`}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <Stat k={t.cPaid} v={sr(B.paid)} s={per(N)} tone="b" />
            <Stat k={t.cGot} v={sr(B.received)} s={income ? t.cIncome(sr(B.payouts), freqW) : t.cGotSub} tone="b" />
            <Stat k={t.cNet} v={sr(B.net)} s={t.cNetSub} tone="b" />
            <Stat k={t.cIrr} v={pct(B.irrPost)} s={t.cIrrSub} tone="b" />
            <Stat k={t.cReal} v={sr(B.real)} s={t.cRealSub(S.infl)} tone="b" />
            <Stat k={t.cDiff} v={`${diff >= 0 ? "+" : "−"}${sr(Math.abs(diff))}`} s={t.cDiffSub} tone={diff >= 0 ? "b" : "warn"} />
          </div>
        </div>
      </div>

      {B.short > 0 && (
        <Panel title={t.ranOut} tone="risk">
          <p className="text-[14px] text-navy/75">{t.ranOutTxt(sr(B.short))}</p>
        </Panel>
      )}

      {/* three-path view (brief E-03) */}
      <Panel title={t.pathsTitle} sub={income ? t.pathsIncome(rLo, rMid, rHi) : t.pathsSub(rLo, rMid, rHi)} tone="moss" icon={<TrendUp size={20} weight="duotone" />}>
        <StatGrid>
          {[P.lo, B, P.hi].map((s, i) => (
            <Stat key={i} k={`${t.path[i]} · ${P.rates[i]}%`} v={sr(s.net)} s={`${t.cNet} · ${pct(s.irrPost)}`} tone="b" />
          ))}
          <Stat k={`${t.A} · ${aName}`} v={sr(A.net)} s={`${t.cNet} · ${pct(A.irrPost)}`} tone="a" />
        </StatGrid>
      </Panel>

      {/* ledger (brief E-02, E-08) */}
      <Panel title={t.sideTitle} sub={t.sideSub(per(N))} icon={<Scales size={20} weight="duotone" />}>
        <div className="table-scroll overflow-x-auto rounded-[14px] border border-line">
          <table className="w-full min-w-[600px] border-collapse text-[13.5px] tabular">
            <thead>
              <tr className="bg-navy text-[12.5px] text-white">
                <th className="px-3 py-2.5 text-left font-semibold">{t.thWhat}</th>
                {cols.map((h) => (
                  <th key={h} className="px-3 py-2.5 text-right font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ledger.map(([k, f]) => (
                <tr key={k} className="border-t border-line">
                  <td className="bg-wash px-3 py-2.5 font-semibold text-navy">{k}</td>
                  {sides.map((s, i) => (
                    <td key={i} className={`px-3 py-2.5 text-right ${i === 2 ? "font-semibold text-forest" : i ? "text-forest" : ""}`}>
                      {f(s)}
                    </td>
                  ))}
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
            { l: `${t.A} · ${aName}`, v: A.net, c: C.pol },
            { l: `B @ ${rLo}%`, v: P.lo.net, c: C.mf2 },
            { l: `B @ ${rMid}%`, v: B.net, c: C.mf },
            { l: `B @ ${rHi}%`, v: P.hi.net, c: C.mf2 },
          ]}
        />
      </Panel>

      <Panel title={t.irrTitle} sub={t.irrSub} icon={<Percent size={20} weight="duotone" />}>
        <IrrBars
          infl={S.infl}
          inflLabel={t.inflL}
          rows={[
            { l: `${t.A} · ${aName}`, v: A.irrPost || 0, c: C.pol },
            { l: `B @ ${rLo}%`, v: P.lo.irrPost || 0, c: C.mf2 },
            { l: `B @ ${rMid}%`, v: B.irrPost || 0, c: C.mf },
            { l: `B @ ${rHi}%`, v: P.hi.irrPost || 0, c: C.mf2 },
          ]}
        />
      </Panel>

      <Panel title={t.lineTitle} sub={t.lineSub} icon={<ChartLineUp size={20} weight="duotone" />}>
        <Lines
          xs={xs}
          lang={lang}
          label={(m) => `${t.tYear} ${rowLabel(m)}`}
          series={[
            { l: `B · ${t.mf}`, c: C.mf, v: valueLine(B, dep0) },
            { l: `A · ${aName}`, c: C.pol, v: valueLine(A, dep0) },
            { l: t.lgPaid, c: C.inv, v: paidLine(A, dep0), dash: true },
          ]}
        />
        <Legend
          items={[
            { c: C.mf, l: `${t.B} · ${t.mf} @ ${rMid}%` },
            { c: C.pol, l: `${t.A} · ${aName}` },
            { c: C.inv, l: t.lgPaid, dash: true },
          ]}
        />
      </Panel>

      {/* reference rates with source and date (brief E-07) */}
      <Panel title={t.ratesTitle} sub={t.ratesSub} icon={<Info size={20} weight="duotone" />}>
        <ul className="grid gap-2 text-[13.5px] leading-relaxed text-navy/80">
          {rateLine(P.prod)}
          <li className="flex gap-2.5">
            <span className="mt-[9px] size-2 shrink-0 rounded-full bg-forest" />
            <span>
              {t.mfRates(S.retLo, S.ret, S.retHi)}
              {income && <> · {t.mfWd(rMid)}</>}
            </span>
          </li>
          <li className="pl-[18px] text-navy/60">
            {!free && <>{t.slabUsed(S.slab)} · </>}
            {t.inflUsed(S.infl)}
          </li>
        </ul>
      </Panel>

      <Notes
        cols={[
          { h: `${t.A} · ${aName}`, list: t.listA[P.prod], dot: "bg-navy", ring: "border-navy/20" },
          { h: `${t.B} · ${t.mf}`, list: [...t.listB(S.ret), ...(income ? [t.listBIncome(freqW, rMid)] : [])], dot: "bg-forest", ring: "border-forest/30" },
        ]}
      />

      <Talk title={t.talkTitle} lines={talk} />

      <YearTable
        title={t.tblOpen}
        head={[t.tYear, t.tIn, `A · ${t.tVal}`, ...(income ? [`A · ${t.tPay}`] : []), ...(free ? [] : [`A · ${t.tTax}`]), `B · ${t.tVal}`, ...(income ? [`B · ${t.tPay}`] : []), `B · ${t.tTax}`]}
        rows={A.rows.map((r, i) => {
          const b = B.rows[i];
          const dash = <span className="text-navy/30">·</span>;
          const m = (v: number) => (v ? inr(v) : dash);
          return {
            k: r.m,
            hl: r.pay > 0 && !income,
            cells: [
              rowLabel(r.m),
              m(r.inv),
              inr(r.bal),
              ...(income ? [m(r.pay)] : []),
              ...(free ? [] : [m(r.tax)]),
              <b key="b" className="font-semibold text-forest">
                {inr(b?.bal ?? 0)}
              </b>,
              ...(income ? [m(b?.pay ?? 0)] : []),
              m(b?.tax ?? 0),
            ],
          };
        })}
      />
    </>
  );

  return frame({
    cover,
    summary,
    tags: (
      <>
        <span className="rounded-full bg-navy/[0.07] px-3 py-1 text-navy">A · {aName}</span>
        <span className="rounded-full bg-moss px-3 py-1 text-forest">B · {t.mf}</span>
      </>
    ),
    body,
  });
}
