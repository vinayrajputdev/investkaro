"use client";

import Link from "next/link";
import { ArrowUpRight, ChartBar, ChatsCircle, Receipt, ShieldCheck, Table, Target } from "@phosphor-icons/react";
import type { Locale } from "@/i18n";
import { goalText } from "@/i18n/calc-goal";
import { commonText } from "@/i18n/calc-common";
import { MF, RISK_SOURCE } from "@/lib/assumptions";
import { inr, shortR } from "@/lib/fmt";
import * as G from "@/lib/goal";
import * as P from "@/lib/planner";
import { asOfDate } from "@/lib/inflation";
import { ActionBar, EditInputs, Field, FormCard, Legend, Panel, PrintFooter, ReportCover, Rich, Stat, StatGrid, Step, Tiles, Warn, usePersisted, useShareableUrl } from "./kit";
import { C, DotGrid, GrowthBars } from "./charts";

export default function GoalPlanner({ lang, page }: { lang: Locale; page: "form" | "results" }) {
  const t = goalText[lang];
  const c = commonText[lang];
  const [S, set, ready] = usePersisted<G.GoalState>("ik-goal", G.GOAL_DEFAULTS);
  useShareableUrl(S, ready && page === "results");
  const sr = (v: number) => shortR(v, lang);
  const yr = t.yr;
  const asOf = asOfDate(MF.infl.asOf, lang);

  const r = G.solveGoal(S);
  const cat = G.goalCat(S);
  const rk = G.goalRisk(S);
  const goalName = t.goals[S.goal][0];
  const base = `/${lang}/calculators/goal-planner`;
  const file = "InvestKaro_GoalPlanner";
  const summary = t.summary(goalName, inr(S.cost), S.years, inr(S.saved), S.ret, S.infl);
  const covered = r.gap <= 0;

  const field = (key: keyof G.GoalState, label: string, sub: string, min: number, max: number, step: number, kind: "money" | "pct" | "yr", quick?: number[]) => (
    <Field
      key={key}
      label={label}
      sub={sub || undefined}
      value={S[key] as number}
      onChange={(v) => set({ [key]: v } as Partial<G.GoalState>)}
      min={min}
      max={max}
      step={step}
      kind={kind}
      quick={quick}
      lang={lang}
      yr={yr}
    />
  );

  const riskNote = (
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <div className="rounded-[14px] border border-line bg-white p-3.5">
        <div className="text-[12.5px] font-semibold text-navy/60">{t.meter}</div>
        <div className="mt-0.5 text-[16px] font-bold text-risk">{t.meterVal}</div>
        <p className="mt-1 text-[12.5px] leading-snug text-navy/55">{t.meterSub}</p>
      </div>
      <div className="rounded-[14px] border border-line bg-white p-3.5">
        <div className="text-[12.5px] font-semibold text-navy/60">{t.riskTitle}</div>
        <p className="mt-1 text-[14px] leading-snug text-navy">
          {rk.pct === 0 ? t.riskLineZero(rk.tenure) : t.riskLine(rk.tenure, `${rk.pct}%${cat.est ? "*" : ""}`)}
        </p>
      </div>
    </div>
  );

  if (page === "form")
    return (
      <FormCard href={`${base}/results`} label={c.see} note={c.seeNote}>
        <Step n={1} title={t.s1} hint={t.s1h}>
          <Tiles
            min={170}
            items={G.GOALS.map((g) => ({ id: g.id, t: t.goals[g.id][0], d: `${t.goals[g.id][1]} · ${sr(g.cost)}, ${g.years} ${yr}` }))}
            value={S.goal}
            onPick={(id) => {
              const g = G.GOALS.find((x) => x.id === id)!;
              set({ goal: id, cost: g.cost, years: g.years });
            }}
          />
        </Step>
        <Step n={2} title={t.s2} hint={t.s2h}>
          <Tiles items={P.CATS.map((x) => ({ id: x.id, t: t.cats[x.id][0], d: t.cats[x.id][1] }))} value={S.cat} onPick={(id) => set({ cat: id, ret: P.CATS.find((x) => x.id === id)!.def })} />
          <p className="mt-3 rounded-[14px] bg-wash p-3.5 text-[13px] leading-relaxed text-navy/70">{t.warnCat(cat.hist, cat.def)}</p>
          {riskNote}
        </Step>
        <Step n={3} title={t.s3} hint={t.s3h}>
          <div className="grid gap-3 md:grid-cols-2 md:items-start">
            {field("cost", t.f.cost, t.f.costSub, 10000, 100000000, 10000, "money", [500000, 1000000, 2500000, 5000000, 10000000])}
            {field("years", t.f.years, "", 1, 40, 1, "yr", [3, 5, 10, 15, 20, 25])}
            {field("saved", t.f.saved, t.f.savedSub, 0, 50000000, 10000, "money", [0, 100000, 500000, 1000000])}
            {field("infl", t.f.infl, t.f.inflSub(asOf), 0, 15, 0.5, "pct", [5, 6, 7, 8, 10])}
            {field("ret", t.f.ret, t.f.retSub(asOfDate(MF.ret.asOf, lang)), 1, 25, 0.5, "pct", [10, 12, 14])}
            {field("stepup", t.f.stepup, t.f.stepupSub, 0, 25, 1, "pct", [5, 10, 15])}
          </div>
          {S.ret > MF.warnAbove.value && <Warn>{t.warnHigh(S.ret)}</Warn>}
        </Step>
      </FormCard>
    );
  if (!ready) return <div className="min-h-[70vh]" aria-busy="true" />;

  /* ---- PDF cover rows (brief F-03) ---- */
  const cover: [string, string][] = [
    [t.cover.goal, goalName],
    [t.cover.cost, inr(S.cost)],
    [t.cover.years, `${S.years} ${yr}`],
    [t.cover.infl, `${S.infl}%`],
    [t.cover.saved, inr(S.saved)],
    [t.cover.fund, t.cats[S.cat][0]],
    [t.cover.ret, `${S.ret}%`],
    [t.cover.stepup, `${S.stepup}%`],
    [t.cover.future, inr(r.future)],
    [t.cover.sip, inr(Math.ceil(r.sipFlat))],
    [t.cover.stepSip, inr(Math.ceil(r.sipStep))],
    [t.cover.lump, inr(Math.ceil(r.lump))],
  ];

  /* ---- plain words (brief D-08) ---- */
  const s = t.script;
  const script = [s.cost(goalName, sr(S.cost), S.infl, S.years, sr(r.future))];
  if (S.saved > 0) script.push(covered ? s.covered(sr(S.saved), sr(r.savedFuture)) : s.saved(sr(S.saved), S.ret, sr(r.savedFuture), sr(r.gap)));
  if (!covered) script.push(s.ways(inr(Math.ceil(r.sipFlat)), inr(Math.ceil(r.sipStep)), S.stepup, sr(r.lump)));
  script.push(s.risk(rk.tenure, S.ret));

  const end = r.rows[r.rows.length - 1];
  const ways: { k: string; v: string; per?: boolean; s: string; put: number; href: string | null }[] = [
    { k: t.wayFlat, v: inr(Math.ceil(r.sipFlat)), per: true, s: t.wayFlatS(S.years), put: r.investedFlat, href: G.plannerHref(lang, S, r, "flat") },
    {
      k: t.wayStep,
      v: inr(Math.ceil(r.sipStep)),
      per: true,
      s: t.wayStepS(S.stepup, inr(Math.ceil(r.sipStepLast))),
      put: r.investedStep,
      href: S.saved > 0 ? null : G.plannerHref(lang, S, r, "step"),
    },
    { k: t.wayLump, v: inr(Math.ceil(r.lump)), s: t.wayLumpS, put: r.investedLump, href: G.plannerHref(lang, S, r, "lump") },
  ];

  const topBar = (
    <>
      <div className="no-print flex flex-wrap items-end justify-between gap-3 max-md:hidden">
        <EditInputs href={base} label={c.edit} />
        <span className="rounded-full bg-moss px-3 py-1 text-[12.5px] font-semibold text-forest">{t.illustrative}</span>
      </div>
      <div className="max-md:hidden">
        <ActionBar lang={lang} title={t.pageTitle} file={file} calc="goal" summary={summary} />
      </div>
    </>
  );

  return (
    <div className="mx-auto max-w-[1100px]">
      <div id="results" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
        <ReportCover lang={lang} title={t.cover.title} rows={cover} />
        {topBar}

        {/* headline: the future cost */}
        <div className="avoid-break relative overflow-hidden rounded-[24px] bg-navy p-5 text-white md:p-7">
          <div aria-hidden className="bg-grid-dark absolute inset-0" />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-white/60">
                <Target size={18} weight="duotone" className="text-leaf" />
                {t.hero(goalName, S.years)}
              </div>
              <div className="mt-2 font-display text-[2.1rem] font-semibold leading-none tracking-[-0.02em] text-amber tabular md:text-[2.8rem]">{sr(r.future)}</div>
              <div className="mt-2 text-[14px] text-white/70">
                {t.heroToday(sr(S.cost))} · {t.heroInfl(S.infl)}
              </div>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold text-white/80 md:hidden">{t.illustrative}</span>
          </div>
        </div>

        {S.ret > MF.warnAbove.value && <Warn>{t.warnHigh(S.ret)}</Warn>}

        <StatGrid>
          <Stat k={t.future} v={sr(r.future)} s={t.futureS} />
          {S.saved > 0 && <Stat k={t.savedF} v={sr(r.savedFuture)} s={t.savedFS(S.ret)} tone="gain" />}
          {S.saved > 0 && <Stat k={t.gap} v={sr(r.gap)} s={t.gapS} tone="accent" />}
          <Stat k={t.real} v={sr(end.real)} s={t.realS} />
        </StatGrid>

        {/* three answers */}
        {covered ? (
          <Panel tone="moss">
            <p className="text-[15px] leading-relaxed text-navy">{t.covered}</p>
          </Panel>
        ) : (
          <Panel title={t.waysTitle} sub={t.waysSub} tone="moss">
            <div className="grid gap-3 md:grid-cols-3">
              {ways.map((w) => (
                <div key={w.k} className="avoid-break flex min-w-0 flex-col rounded-[16px] border border-line bg-white p-4">
                  <div className="text-[13px] font-semibold text-navy/60">{w.k}</div>
                  <div className="mt-1 font-display text-[1.6rem] font-semibold leading-tight tracking-[-0.02em] text-forest tabular">
                    {w.v}
                    {w.per && <span className="ml-1 text-[14px] font-semibold text-navy/50">{t.perMonth}</span>}
                  </div>
                  <div className="mt-1 text-[12.5px] leading-snug text-navy/60">{w.s}</div>
                  <div className="mt-2 text-[12.5px] font-semibold text-navy/75">{t.putIn(sr(w.put))}</div>
                  {w.href && (
                    <Link href={w.href} className="no-print mt-auto inline-flex items-center gap-1.5 pt-3 text-[13px] font-semibold text-forest underline-offset-4 hover:underline">
                      {t.check}
                      <ArrowUpRight size={14} weight="bold" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
            <p className="no-print mt-3 text-[12.5px] text-navy/55">{t.checkNote}</p>
          </Panel>
        )}

        {/* growth of the flat SIP route (brief D-07) */}
        {r.rows.length > 1 && (
          <Panel title={t.growTitle} sub={t.growSub} icon={<ChartBar size={20} weight="duotone" />}>
            <GrowthBars rows={r.rows} accY={S.years} invY={S.years} view={S.years} onPick={() => {}} />
            <Legend
              items={[
                { c: C.inv, l: t.lgInv },
                { c: C.mf, l: t.lgGain },
              ]}
            />
          </Panel>
        )}

        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* tax (brief D-09) */}
          <Panel title={t.taxTitle} sub={t.taxSub(MF.ltcg.value, sr(MF.ltcgExempt.value))} icon={<Receipt size={20} weight="duotone" />} tone="amber">
            <div className="grid grid-cols-2 gap-2.5">
              <Stat k={t.taxGain} v={sr(r.gain)} s={t.taxGainS} tone="gain" />
              <Stat k={t.taxEst} v={sr(r.tax)} s={t.taxEstS} />
              <div className="col-span-2">
                <Stat k={t.taxNet} v={sr(r.endValue - r.tax)} s={t.taxNetS} />
              </div>
            </div>
          </Panel>

          {/* risk by holding period (brief D-02) */}
          <Panel title={t.riskTitle} sub={t.riskSub} icon={<ShieldCheck size={20} weight="duotone" />}>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {P.RISK_YEARS.map((y) => {
                const p = cat.risk[y];
                if (p === null || p === undefined) return null;
                const now = rk.tenure === y;
                return (
                  <div key={y} className={`rounded-[14px] border p-3 text-center ${now ? "border-forest bg-moss ring-2 ring-forest/30" : "border-line bg-white"}`}>
                    <div className="text-[13px] font-bold text-navy tabular">
                      {y} {yr}
                    </div>
                    <div className="mt-2">
                      <DotGrid pct={p} />
                    </div>
                    <div className="mt-2 text-[13.5px] font-bold tabular" style={{ color: p > 10 ? C.risk : p > 0 ? "#b7791f" : C.mf }}>
                      {p === 0 ? t.almostZero : t.about(p)}
                      {cat.est ? "*" : ""}
                    </div>
                  </div>
                );
              })}
            </div>
            <Legend
              items={[
                { c: C.risk, l: t.bad },
                { c: C.empty, l: t.ok },
              ]}
            />
            <p className="mt-3 text-[12.5px] leading-snug text-navy/60">
              {t.meter}: <b className="font-semibold text-risk">{t.meterVal}</b>. {t.meterSub}
            </p>
          </Panel>
        </div>

        {/* plain words (brief D-08) */}
        <Panel title={t.scriptTitle} tone="moss" icon={<ChatsCircle size={20} weight="duotone" />}>
          <div className="grid gap-2.5 text-[15.5px] leading-[1.85] text-navy">
            {script.map((p, i) => (
              <p key={i}>
                <Rich text={p} hl />
              </p>
            ))}
          </div>
        </Panel>

        {/* table (brief D-07, D-04) */}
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
                    <th className="px-3 py-2.5 text-right font-semibold">{t.thInv}</th>
                    <th className="px-3 py-2.5 text-right font-semibold">{t.thGain}</th>
                    <th className="px-3 py-2.5 text-right font-semibold">{t.thVal}</th>
                    <th className="px-3 py-2.5 text-right font-semibold">{t.thReal}</th>
                    {!covered && <th className="px-3 py-2.5 text-right font-semibold">{t.thStep}</th>}
                  </tr>
                </thead>
                <tbody>
                  {r.rows.slice(1).map((row) => (
                    <tr key={row.y} className="border-t border-line bg-white">
                      <td className="px-3 py-2 font-semibold">{row.y}</td>
                      <td className="px-3 py-2 text-right">{inr(row.inv)}</td>
                      <td className="px-3 py-2 text-right text-forest">{inr(row.bal - row.inv)}</td>
                      <td className="px-3 py-2 text-right font-semibold">{inr(row.bal)}</td>
                      <td className="px-3 py-2 text-right text-navy/70">{inr(row.real)}</td>
                      {!covered && <td className="px-3 py-2 text-right">{inr(row.stepSip)}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </Panel>

        <ActionBar lang={lang} title={t.pageTitle} file={file} calc="goal" summary={summary} />
        {/* Phones get the buttons only here, after the results. */}
        <div className="no-print md:hidden">
          <EditInputs href={base} label={c.edit} />
        </div>

        {/* sources and disclaimer (brief D-10, E-07) */}
        <div className="avoid-break grid gap-2.5 border-t border-line pt-5 text-[12.5px] leading-relaxed text-navy/60">
          <p>
            <span className="rounded-full bg-moss px-2.5 py-0.5 font-semibold text-forest">{t.illustrative}</span>
          </p>
          <p>{t.method(asOf)}</p>
          <p>
            {t.source} ({asOfDate(RISK_SOURCE.asOf, lang)})
            {cat.est && (
              <>
                {" "}
                <Rich text={t.flexiNote} />
              </>
            )}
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
}
