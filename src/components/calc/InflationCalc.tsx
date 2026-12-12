"use client";

import { ChartBar, ChatsCircle, ShoppingCart, Table, TrendUp } from "@phosphor-icons/react";
import type { Locale } from "@/i18n";
import { inflText } from "@/i18n/calc-inflation";
import { commonText } from "@/i18n/calc-common";
import { MF } from "@/lib/assumptions";
import { inr, shortR } from "@/lib/fmt";
import * as I from "@/lib/inflation";
import { asOfDate } from "@/lib/inflation";
import { ActionBar, EditInputs, Field, FormCard, Legend, Panel, PrintFooter, ReportCover, Rich, Stat, StatGrid, Step, Tiles, usePersisted, useShareableUrl, useWidth } from "./kit";
import { C } from "./charts";

const NUM = "var(--font-archivo), sans-serif";

/** Stacked year bars: a lower part and an upper part, each with its own colour. */
function StackBars({ rows, lo, hi }: { rows: { y: number; a: number; b: number }[]; lo: string; hi: string }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const H = W < 500 ? 220 : 270;
  const pad = { l: 4, r: 4, t: 12, b: 26 };
  const n = rows.length;
  if (n < 1) return <div ref={ref} />;
  let max = 0;
  rows.forEach((r) => (max = Math.max(max, r.a + r.b)));
  if (max <= 0) max = 1;
  const bw = (W - pad.l - pad.r) / n;
  const gap = Math.min(5, bw * 0.22);
  const plotH = H - pad.t - pad.b;
  const every = n > 24 ? 5 : n > 12 ? 2 : 1;
  const labelEvery = W < 500 && every < 5 ? every * 2 : every;
  return (
    <div ref={ref}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" className="block overflow-visible">
        {rows.map((r, k) => {
          const x = pad.l + k * bw + gap / 2,
            w = bw - gap;
          const hA = (r.a / max) * plotH,
            hB = (r.b / max) * plotH;
          const show = k === 0 || k === n - 1 || r.y % labelEvery === 0;
          return (
            <g key={r.y}>
              <rect x={x} y={pad.t + plotH - hA - hB} width={w} height={Math.max(0, hA + hB)} rx={Math.min(3, w / 3)} fill={hi} />
              <rect x={x} y={pad.t + plotH - hA} width={w} height={Math.max(0, hA)} fill={lo} />
              {show && (
                <text x={x + w / 2} y={H - 8} fontSize={11.5} fontWeight={600} textAnchor="middle" fill={C.mute} fontFamily={NUM}>
                  {r.y}
                </text>
              )}
            </g>
          );
        })}
        <line x1={pad.l} y1={pad.t + plotH} x2={W - pad.r} y2={pad.t + plotH} stroke={C.pol} strokeWidth={1.5} />
      </svg>
    </div>
  );
}

export default function InflationCalc({ lang, page }: { lang: Locale; page: "form" | "results" }) {
  const t = inflText[lang];
  const c = commonText[lang];
  const [S, set, ready] = usePersisted<I.InflState>("ik-inflation", I.INFL_DEFAULTS);
  useShareableUrl(S, ready && page === "results");
  const sr = (v: number) => shortR(v, lang);
  const yr = t.yr;
  const asOf = asOfDate(MF.infl.asOf, lang);
  const fut = S.mode === "future";

  const r = I.inflate(S);
  const base = `/${lang}/calculators/inflation-calculator`;
  const file = "InvestKaro_Inflation";
  const modeName = t.modes[S.mode][0];
  const summary = t.summary(modeName, inr(S.amount), S.years, S.infl);
  const pctS = `${Math.abs(r.changePct).toFixed(1)}%`;
  const dbl = r.doubling === null ? null : r.doubling.toFixed(1);

  if (page === "form")
    return (
      <FormCard href={`${base}/results`} label={c.see} note={c.seeNote}>
        <Step n={1} title={t.s1} hint={t.s1h}>
          <Tiles items={I.INFL_MODES.map((id) => ({ id, t: t.modes[id][0], d: t.modes[id][1] }))} value={S.mode} onPick={(id) => set({ mode: id })} />
        </Step>
        <Step n={2} title={t.s2} hint={t.s2h}>
          <div className="grid gap-3 md:grid-cols-2 md:items-start">
            <Field
              label={fut ? t.f.amountFuture : t.f.amountToday}
              sub={fut ? t.f.amountFutureSub : t.f.amountTodaySub}
              value={S.amount}
              onChange={(v) => set({ amount: v })}
              min={1000}
              max={100000000}
              step={1000}
              kind="money"
              quick={[10000, 100000, 500000, 1000000, 10000000]}
              lang={lang}
              yr={yr}
            />
            <Field label={t.f.years} value={S.years} onChange={(v) => set({ years: v })} min={1} max={50} step={1} kind="yr" quick={[5, 10, 15, 20, 30]} lang={lang} yr={yr} />
            <Field label={t.f.infl} sub={t.f.inflSub(asOf)} value={S.infl} onChange={(v) => set({ infl: v })} min={0} max={15} step={0.5} kind="pct" quick={[4, 5, 6, 7, 8]} lang={lang} yr={yr} />
          </div>
        </Step>
      </FormCard>
    );
  if (!ready) return <div className="min-h-[70vh]" aria-busy="true" />;

  const cover: [string, string][] = [
    [t.cover.mode, modeName],
    [t.cover.amount, inr(S.amount)],
    [t.cover.years, `${S.years} ${yr}`],
    [t.cover.infl, `${S.infl}%`],
    [t.cover.answer, inr(r.answer)],
  ];

  const s = t.script;
  const script = [fut ? s.future(sr(S.amount), S.years, S.infl, sr(r.answer)) : s.today(sr(S.amount), S.years, S.infl, sr(r.answer))];
  if (dbl) script.push(s.double(dbl));
  script.push(s.saving(S.infl), s.note);

  /* chart rows: future = today's amount + rise; today = worth today + lost part */
  const bars = r.rows.slice(1).map((row) => (fut ? { y: row.y, a: S.amount, b: row.value - S.amount } : { y: row.y, a: row.value, b: S.amount - row.value }));
  const lakh = I.inflate({ ...S, mode: "future", amount: 100000 }).answer;

  return (
    <div className="mx-auto max-w-[1100px]">
      <div id="results" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <ReportCover lang={lang} title={t.cover.title} rows={cover} />

        <div className="no-print flex flex-wrap items-end justify-between gap-3 max-md:hidden">
          <EditInputs href={base} label={c.edit} />
          <span className="rounded-full bg-moss px-3 py-1 text-[12.5px] font-semibold text-forest">{t.illustrative}</span>
        </div>
        <div className="max-md:hidden">
          <ActionBar lang={lang} title={t.pageTitle} file={file} calc="inflation" summary={summary} />
        </div>

        <div className="avoid-break relative overflow-hidden rounded-[24px] bg-navy p-5 text-white md:p-7">
          <div aria-hidden className="bg-grid-dark absolute inset-0" />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-white/60">
                <TrendUp size={18} weight="duotone" className="text-leaf" />
                {fut ? t.heroFuture(sr(S.amount), S.years) : t.heroToday(sr(S.amount), S.years)}
              </div>
              <div className="mt-2 font-display text-[2.1rem] font-semibold leading-none tracking-[-0.02em] text-amber tabular md:text-[2.8rem]">{sr(r.answer)}</div>
              <div className="mt-2 text-[14px] text-white/70">{t.heroInfl(S.infl)}</div>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold text-white/80 md:hidden">{t.illustrative}</span>
          </div>
        </div>

        <StatGrid>
          <Stat k={t.amount} v={sr(S.amount)} s={fut ? t.amountFutureS : t.amountTodayS(S.years)} tone="accent" />
          <Stat k={fut ? t.answerFuture : t.answerToday} v={sr(r.answer)} s={fut ? t.answerFutureS : t.answerTodayS} />
          <Stat k={fut ? t.rise : t.lost} v={sr(Math.abs(r.change))} s={fut ? t.riseS(pctS) : t.lostS(pctS)} />
          <Stat k={t.double} v={dbl ? `${dbl} ${yr}` : "n/a"} s={dbl ? t.doubleS : t.doubleNone} />
        </StatGrid>

        <Panel title={t.ppTitle} tone="amber" icon={<ShoppingCart size={20} weight="duotone" />}>
          <div className="grid gap-2 text-[15.5px] leading-relaxed text-navy">
            <p>
              <Rich text={fut ? t.ppFuture(sr(S.amount), sr(r.answer), S.years) : t.ppToday(sr(S.amount), sr(r.answer), S.years)} />
            </p>
            <p>
              <Rich text={t.ppLakh(sr(lakh), S.years)} />
            </p>
          </div>
        </Panel>

        {bars.length > 0 && (
          <Panel title={fut ? t.chartTitleFuture : t.chartTitleToday} sub={fut ? t.chartSubFuture : t.chartSubToday} icon={<ChartBar size={20} weight="duotone" />}>
            <StackBars rows={bars} lo={fut ? C.inv : C.amber} hi={fut ? C.amber : C.empty} />
            <Legend
              items={
                fut
                  ? [
                      { c: C.inv, l: t.lgBase },
                      { c: C.amber, l: t.lgRise },
                    ]
                  : [
                      { c: C.amber, l: t.lgWorth },
                      { c: C.empty, l: t.lgLost },
                    ]
              }
            />
          </Panel>
        )}

        <Panel title={t.scriptTitle} tone="moss" icon={<ChatsCircle size={20} weight="duotone" />}>
          <div className="grid gap-2.5 text-[15.5px] leading-[1.85] text-navy">
            {script.map((p, i) => (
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
              {t.tblTitle}
              <span className="no-print ml-auto text-2xl text-navy/40 transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="table-scroll mt-4 max-h-[420px] overflow-auto rounded-[14px] border border-line">
              <table className="w-full border-collapse text-[13px] tabular">
                <thead>
                  <tr className="sticky top-0 bg-navy text-left text-[12px] text-white">
                    <th className="px-3 py-2.5 font-semibold">{t.thYear}</th>
                    <th className="px-3 py-2.5 text-right font-semibold">{t.thFactor}</th>
                    <th className="px-3 py-2.5 text-right font-semibold">{fut ? t.thCost : t.thWorth}</th>
                  </tr>
                </thead>
                <tbody>
                  {r.rows.slice(1).map((row) => (
                    <tr key={row.y} className="border-t border-line bg-white">
                      <td className="px-3 py-2 font-semibold">{row.y}</td>
                      <td className="px-3 py-2 text-right text-navy/70">{row.factor.toFixed(3)}×</td>
                      <td className="px-3 py-2 text-right font-semibold">{inr(row.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </Panel>

        <ActionBar lang={lang} title={t.pageTitle} file={file} calc="inflation" summary={summary} />
        <div className="no-print md:hidden">
          <EditInputs href={base} label={c.edit} />
        </div>

        <div className="avoid-break grid gap-2.5 border-t border-line pt-5 text-[12.5px] leading-relaxed text-navy/60">
          <p>
            <span className="rounded-full bg-moss px-2.5 py-0.5 font-semibold text-forest">{t.illustrative}</span>
          </p>
          <p>{t.method(asOf)}</p>
          <p>
            <Rich text={t.disclaimer} />
          </p>
          <p>
            <b className="font-semibold text-navy">{c.by}</b> · {c.amfi}
          </p>
        </div>
      </div>
      <PrintFooter lang={lang} />
    </div>
  );
}
