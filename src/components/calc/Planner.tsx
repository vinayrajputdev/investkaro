"use client";

import { ChartBar, ChatsCircle, ShieldCheck, Table, TrendUp } from "@phosphor-icons/react";
import type { Locale } from "@/i18n";
import { plannerText } from "@/i18n/calc-planner";
import { commonText } from "@/i18n/calc-common";
import { inr, shortR } from "@/lib/fmt";
import * as P from "@/lib/planner";
import { ActionBar, Field, Legend, Panel, PrintFooter, ReportCover, Rich, Stat, StatGrid, Step, Tiles, Warn, usePersisted } from "./kit";
import { C, CompareBars, CorpusLine, DotGrid, Donut, GrowthBars } from "./charts";

export default function Planner({ lang }: { lang: Locale }) {
  const t = plannerText[lang];
  const c = commonText[lang];
  const [S, set] = usePersisted<P.PlanState>("ik-planner", P.PLAN_DEFAULTS);
  const sr = (v: number) => shortR(v, lang);

  const sim = P.simulate(S);
  const aY = P.accYears(S),
    wY = P.wdYears(S),
    totY = aY + wY,
    iY = P.investYears(S);
  const view = Math.max(1, Math.min(S.viewYear, totY));
  const row = sim.rows[Math.min(view, sim.rows.length - 1)] ?? sim.rows[sim.rows.length - 1];
  const isWd = row.y > aY;
  const isWait = !isWd && row.y > iY;
  const adv = P.swpAdvice(S, sim);
  const tx = P.taxAt(row);
  const gainNow = row.bal + row.wd - row.inv;
  const real = row.bal / Math.pow(1 + S.infl / 100, row.y);
  const cat = P.catOf(S);
  const rk = P.riskFor(S, aY > 0 ? aY : S.swpYears);
  const m = S.mode;
  const yr = t.yr;

  const field = (key: keyof P.PlanState, label: string, sub: string, min: number, max: number, step: number, kind: "money" | "pct" | "yr", quick?: number[], extra?: React.ReactNode) => (
    <Field
      key={key}
      label={label}
      sub={sub || undefined}
      value={S[key] as number}
      onChange={(v) => set({ [key]: v } as Partial<P.PlanState>)}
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

  /* ---- suggested withdrawal amount ---- */
  const tip = (buttons: boolean) => {
    if (!adv) return null;
    let body: string, sub: string;
    if (adv.ideal >= 500) {
      body = t.tipIdeal(inr(adv.ideal));
      sub = t.tipIdealSub(adv.idealRate.toFixed(1), sr(adv.corpus), inr(adv.flat), inr(adv.max), wY);
    } else {
      body = t.tipLow(S.retWd, S.infl, inr(adv.flat));
      sub = t.tipLowSub(inr(adv.max), wY);
    }
    const cur = S.swp;
    let cls: "ok" | "mid" | "bad", msg: string;
    if (adv.ideal >= 500 && cur <= adv.ideal) [cls, msg] = ["ok", t.stOk];
    else if (cur <= adv.flat) [cls, msg] = ["mid", t.stFlat];
    else if (cur <= adv.max) [cls, msg] = ["mid", t.stShrink];
    else [cls, msg] = ["bad", t.stBad];
    const st = {
      ok: "border-forest/40 bg-moss text-forest",
      mid: "border-amber/60 bg-[#fff6e4] text-[#7a5606]",
      bad: "border-risk/40 bg-[#fdf3f2] text-risk",
    }[cls];
    return (
      <div className="mt-4 border-t border-dashed border-line pt-4 text-[13.5px] leading-relaxed">
        <div className="text-[12.5px] font-bold uppercase tracking-wide text-forest">{t.tipHead}</div>
        <p className="mt-1 text-navy">
          <Rich text={body} />
        </p>
        <p className="mt-1.5 text-[12.5px] text-navy/60">{sub}</p>
        {buttons && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {adv.ideal >= 500 && (
              <button type="button" onClick={() => set({ swp: adv.ideal })} className="h-8 rounded-full bg-wash px-3 text-[12.5px] font-semibold text-navy/80 hover:bg-moss hover:text-forest">
                {inr(adv.ideal)} · {t.btnGrow}
              </button>
            )}
            {adv.flat >= 500 && adv.flat !== adv.ideal && (
              <button type="button" onClick={() => set({ swp: adv.flat })} className="h-8 rounded-full bg-wash px-3 text-[12.5px] font-semibold text-navy/80 hover:bg-moss hover:text-forest">
                {inr(adv.flat)} · {t.btnFlat}
              </button>
            )}
          </div>
        )}
        <div className={`mt-3 rounded-[10px] border px-3 py-2 text-[12.5px] font-semibold ${st}`}>{msg}</div>
      </div>
    );
  };

  /* ---- step 3 fields, by plan ---- */
  const inputs: React.ReactNode[] = [];
  if (P.hasSip(S)) inputs.push(field("sip", t.f.sip, "", 500, 200000, 500, "money", [1000, 2000, 5000, 10000, 25000]));
  if (m === "step") inputs.push(field("stepup", t.f.stepup, t.f.stepupSub, 0, 25, 1, "pct", [5, 10, 15]));
  if (P.hasLump(S)) inputs.push(field("lump", t.f.lump, "", 10000, 50000000, 10000, "money", [100000, 500000, 1000000, 5000000, 10000000]));
  inputs.push(field("years", m === "lumpswp" ? t.f.yearsLumpswp : t.f.years, m === "lumpswp" ? t.f.yearsLumpswpSub : "", 1, 40, 1, "yr", [5, 10, 15, 20, 25]));
  if (m === "sip") inputs.push(field("swpDelay", t.f.hold, t.f.holdSub, 0, 25, 1, "yr", [0, 3, 5, 10, 15]));
  if (m === "sipswp" || m === "lumpswp") {
    if (m === "sipswp") inputs.push(field("swpDelay", t.f.wait, t.f.waitSub, 0, 25, 1, "yr", [0, 2, 3, 5, 10]));
    inputs.push(field("swp", t.f.swp, "", 1000, 500000, 1000, "money", [10000, 25000, 50000, 100000], tip(true)));
    inputs.push(field("swpYears", t.f.swpYears, "", 1, 40, 1, "yr", [10, 15, 20, 25, 30]));
    inputs.push(field("swpStep", t.f.swpStep, t.f.swpStepSub, 0, 12, 1, "pct", [0, 5, 6]));
    inputs.push(field("retWd", t.f.retWd, t.f.retWdSub, 4, 14, 0.5, "pct", [8, 9, 10]));
  }
  inputs.push(field("ret", t.f.ret, "", 1, 25, 0.5, "pct", [10, 12, 14]));
  inputs.push(field("infl", t.f.infl, t.f.inflSub, 0, 12, 0.5, "pct", [5, 6, 7]));
  inputs.push(field("slab", t.f.slab, t.f.slabSub, 0, 30, 5, "pct", [0, 5, 20, 30]));

  /* ---- end-of-plan figures ---- */
  const end = sim.rows[sim.rows.length - 1];
  const endGain = end.bal + end.wd - end.inv;
  const gpct = endGain + end.inv > 0 ? Math.round((endGain / (endGain + end.inv)) * 100) : 0;
  const startC = P.corpusAtStart(S, sim);

  /* ---- plain-words script ---- */
  const script: string[] = [];
  {
    const s = t.script;
    const mult = sim.invested > 0 ? (end.bal + end.wd) / sim.invested : 0;
    const waitY = aY - iY;
    if (aY > 0 && m !== "lump" && m !== "lumpswp") script.push(s.sip(inr(S.sip), aY) + (m === "step" ? s.step(S.stepup) : ""));
    if (P.hasLump(S)) script.push(s.lump(sr(S.lump)));
    if (sim.invested > 0) script.push(s.pocket(sr(sim.invested)));
    if (waitY > 0) script.push(wY > 0 ? s.waitSwp(waitY, sr(startC)) : s.waitHold(waitY, sr(startC)));
    if (endGain > 0) script.push(s.gain(S.ret, sr(endGain), mult.toFixed(1)));
    if (wY > 0) {
      script.push(s.swpStart(aY, inr(S.swp)));
      if (adv && adv.ideal >= 500) script.push(s.swpIdeal(inr(adv.ideal)));
      script.push(sim.ranOutMonth === null ? s.swpLeft(wY, sr(sim.final)) : s.swpOut((sim.ranOutMonth / 12).toFixed(1)));
    }
    if (aY > 0) script.push(s.fd(sr(P.fdCompare(S))));
    script.push(s.real(sr(end.bal / Math.pow(1 + S.infl / 100, end.y))));
    script.push(s.risk(rk.tenure));
  }

  /* ---- PDF cover rows ---- */
  const cover: [string, string][] = [
    [t.cover.plan, t.modes[m][0]],
    [t.cover.fund, t.cats[S.cat][0]],
  ];
  if (P.hasSip(S)) cover.push([t.cover.monthly, inr(S.sip)]);
  if (m === "step") cover.push([t.cover.stepup, `${S.stepup}%`]);
  if (P.hasLump(S)) cover.push([t.cover.lump, inr(S.lump)]);
  cover.push([t.cover.investYears, `${iY} ${yr}`]);
  if (aY > iY) cover.push([t.cover.hold, `${aY - iY} ${yr}`]);
  if (wY > 0) {
    cover.push([t.cover.swp, inr(S.swp)], [t.cover.wdYears, `${wY} ${yr}`]);
    if (S.swpStep) cover.push([t.cover.pensionStep, `${S.swpStep}%`]);
    cover.push([t.cover.retWd, `${S.retWd}%`]);
  }
  cover.push([t.cover.ret, `${S.ret}%`], [t.cover.infl, `${S.infl}%`], [t.cover.slab, `${S.slab}%`]);
  const file = "InvestKaro_Planner";

  const mf = P.growAt(S, S.ret),
    fd = P.fdCompare(S),
    lic = P.licCompare(S);
  const mfTax = Math.max(0, mf - sim.invested - 125000) * 0.125;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)] lg:gap-10">
      {/* ---------- inputs ---------- */}
      <aside className="no-print lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-2 lg:[scrollbar-width:thin]">
        <div className="grid gap-8 pb-2">
          <Step n={1} title={t.s1} hint={t.s1h}>
            <Tiles
              items={P.MODES.map((id) => ({ id, t: t.modes[id][0], d: t.modes[id][1] }))}
              value={m}
              onPick={(id) => set({ mode: id, viewYear: 999 })}
            />
          </Step>
          <Step n={2} title={t.s2} hint={t.s2h}>
            <Tiles items={P.CATS.map((x) => ({ id: x.id, t: t.cats[x.id][0], d: t.cats[x.id][1] }))} value={S.cat} onPick={(id) => set({ cat: id, ret: P.CATS.find((x) => x.id === id)!.def })} />
            {S.ret > 15 && <Warn>{t.warnHigh(S.ret)}</Warn>}
            <p className="mt-3 rounded-[14px] bg-wash p-3.5 text-[13px] leading-relaxed text-navy/70">{t.warnCat(cat.hist, cat.def)}</p>
          </Step>
          <Step n={3} title={t.s3} hint={t.s3h}>
            <div className="grid gap-3">{inputs}</div>
          </Step>
        </div>
      </aside>

      {/* ---------- results ---------- */}
      <div id="results" className="grid min-w-0 content-start gap-4">
        <ReportCover lang={lang} title={t.cover.title} rows={cover} />

        <div className="no-print flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-[1.6rem] font-semibold tracking-[-0.02em] text-navy md:text-[2rem]">{c.results}</h2>
          <span className="rounded-full bg-moss px-3 py-1 text-[12.5px] font-semibold text-forest">{t.illustrative}</span>
        </div>

        {/* scrubber (brief D-05) */}
        <div className="avoid-break relative overflow-hidden rounded-[24px] bg-navy p-5 text-white md:p-7">
          <div aria-hidden className="bg-grid-dark absolute inset-0" />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[13px] font-semibold text-white/60">{t.yearLbl}</div>
              <div className="font-display text-[1.9rem] font-semibold leading-none tabular">
                {row.y} <span className="text-white/45">/ {totY}</span>
              </div>
              <span
                className={`mt-2.5 inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${isWd ? "bg-amber text-navy" : isWait ? "bg-leaf text-navy" : "bg-forest text-white"}`}
              >
                {isWd ? t.phWd : isWait ? t.phWait : t.phAcc}
              </span>
            </div>
            <div className="text-right">
              <div className="text-[13px] font-semibold text-white/60">{t.atYear}</div>
              <div className="font-display text-[2.1rem] font-semibold leading-none tracking-[-0.02em] text-amber tabular md:text-[2.6rem]">{sr(row.bal)}</div>
            </div>
          </div>
          <input
            type="range"
            aria-label={t.yearLbl}
            min={1}
            max={Math.max(1, totY)}
            step={1}
            value={row.y}
            onChange={(e) => set({ viewYear: +e.target.value })}
            className="leaf-range no-print relative mt-3"
            style={{ ["--fill" as string]: `${totY > 1 ? ((row.y - 1) / (totY - 1)) * 100 : 100}%` }}
          />
        </div>

        <StatGrid>
          <Stat k={t.invested} v={sr(row.inv)} s={t.investedS} tone="accent" />
          <Stat k={t.gain} v={sr(gainNow)} s={t.gainS} tone="gain" />
          <Stat k={t.total} v={sr(row.bal)} s={t.totalS} />
          {wY > 0 && <Stat k={t.withdrawn} v={sr(row.wd)} s={t.withdrawnS} />}
          <Stat k={t.irr} v={sim.irr === null ? "n/a" : `${sim.irr.toFixed(1)}%`} s={t.irrNote(S.ret)} />
          <Stat k={t.real} v={sr(real)} s={t.realS} />
          {tx.total > 0 && <Stat k={t.taxC} v={sr(tx.total)} s={t.taxCS} />}
          {tx.total > 0 && <Stat k={t.netC} v={sr(row.bal + row.wd - tx.total)} s={t.netCS} tone="gain" />}
        </StatGrid>

        <ActionBar lang={lang} title={t.pageTitle} file={file} />

        {/* growth (brief D-07) */}
        <Panel title={t.growTitle} sub={t.growSub} icon={<ChartBar size={20} weight="duotone" />}>
          <GrowthBars rows={sim.rows} accY={aY} invY={iY} view={row.y} onPick={(y) => set({ viewYear: y })} />
          <Legend
            items={[
              { c: C.inv, l: t.lgInv },
              { c: C.mf, l: t.lgGain },
              ...(aY > iY ? [{ c: C.wait, l: t.lgWait }] : []),
              ...(wY > 0 ? [{ c: C.amber, l: t.lgCorpus }] : []),
            ]}
          />
        </Panel>

        <div className="grid gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Panel title={t.splitTitle} sub={t.splitSub(totY, gpct)} tone="moss">
            <Donut inv={end.inv} gain={endGain} />
            <div className="flex justify-center">
              <Legend
                items={[
                  { c: C.inv, l: `${t.lgInv} ${100 - gpct}%` },
                  { c: C.mf, l: `${t.lgGain} ${gpct}%` },
                ]}
              />
            </div>
          </Panel>

          {/* risk by holding period (brief D-02, B-04) */}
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
          </Panel>
        </div>

        {/* SWP years */}
        {wY > 0 && (
          <Panel
            title={t.swpTitle}
            tone={sim.ranOutMonth === null ? "moss" : "risk"}
            icon={<TrendUp size={20} weight="duotone" />}
            sub={
              <>
                {aY > iY && <p>{t.waitTxt(aY - iY, S.ret, sr(startC))}</p>}
                <p className="mt-1">{sim.ranOutMonth === null ? t.lastsOk(wY, sr(sim.final)) : t.lastsBad((sim.ranOutMonth / 12).toFixed(1))}</p>
              </>
            }
          >
            <CorpusLine rows={sim.rows} accY={aY} />
            {tip(false)}
            <p className="mt-4 border-t border-line pt-4 text-[13px] leading-relaxed text-navy/60">{t.swpCaveat(S.retWd)}</p>
          </Panel>
        )}

        {/* comparison */}
        {aY > 0 && (
          <Panel title={t.cmpTitle} sub={t.cmpSub(inr(sim.invested), aY, S.slab)} tone="amber">
            <CompareBars
              lang={lang}
              items={[
                { l: t.mfL, v: mf, c: C.mf, s: `${S.ret}%` },
                { l: t.fdL, v: fd, c: C.fd, s: `6.5% → ${P.fdRate(S).toFixed(1)}%` },
                { l: t.licL, v: lic, c: C.pol, s: "5%" },
              ]}
            />
            <p className="mt-3 text-[13.5px] leading-relaxed text-navy/70">{t.cmpNote(sr(mfTax), sr(mf - mfTax), sr(Math.max(0, mf - mfTax - fd)))}</p>
          </Panel>
        )}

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

        {/* table (brief D-07) */}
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
                    {wY > 0 && <th className="px-3 py-2.5 text-right font-semibold">{t.thWd}</th>}
                    <th className="px-3 py-2.5 text-right font-semibold">{t.thGain}</th>
                    <th className="px-3 py-2.5 text-right font-semibold">{t.thVal}</th>
                  </tr>
                </thead>
                <tbody>
                  {sim.rows.slice(1).map((r) => (
                    <tr key={r.y} className={`border-t border-line ${r.y > aY ? "bg-[#fff8e8]" : r.y === row.y ? "bg-moss" : "bg-white"}`}>
                      <td className="px-3 py-2 font-semibold">{r.y}</td>
                      <td className="px-3 py-2 text-right">{inr(r.inv)}</td>
                      {wY > 0 && <td className="px-3 py-2 text-right">{inr(r.wd)}</td>}
                      <td className="px-3 py-2 text-right text-forest">{inr(r.bal + r.wd - r.inv)}</td>
                      <td className="px-3 py-2 text-right font-semibold">{inr(r.bal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </Panel>

        <ActionBar lang={lang} title={t.pageTitle} file={file} />

        {/* sources and disclaimer (brief R-02, R-03, R-12) */}
        <div className="avoid-break grid gap-2.5 border-t border-line pt-5 text-[12.5px] leading-relaxed text-navy/60">
          <p>
            {t.source}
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
