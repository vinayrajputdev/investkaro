"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { DownloadSimple, PaperPlaneTilt, X } from "@phosphor-icons/react";
import { getDict, type Locale } from "@/i18n";
import { commonText } from "@/i18n/calc-common";
import { PDF_GATE } from "@/lib/assumptions";
import { cleanMobile, leadMeta, mobileOk, nameOk, sendLead } from "@/lib/lead";
import { CALC_INTEREST, logReport, type ReportLang } from "@/lib/report";
import type { CalcKey } from "../registry";
import { printReport } from "./printReport";

type Err = Partial<Record<"name" | "mobile" | "consent", string>>;

/**
 * The PDF download flow (brief F-04, F-05, F-06): who it is for, which
 * language, and, depending on PDF_GATE, a lead before the download.
 * A native modal <dialog>: the page behind is inert (focus stays inside),
 * Esc closes it and focus returns to the button that opened it.
 */
export function ReportDialog({
  lang,
  open,
  onClose,
  file,
  calc,
  context,
}: {
  lang: Locale;
  open: boolean;
  onClose: () => void;
  file: string;
  calc?: CalcKey;
  /** "<calculator> — <inputs>", sent with a lead. */
  context?: string;
}) {
  const c = commonText[lang];
  const t = getDict(lang).cta;
  const ref = useRef<HTMLDialogElement>(null);
  const uid = useId();
  const [prepared, setPrepared] = useState("");
  const [rlang, setRlang] = useState<ReportLang>(lang);
  const [wantLead, setWantLead] = useState(PDF_GATE === "lead");
  const [errors, setErrors] = useState<Err>({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!open && d.open) d.close();
  }, [open]);

  const closed = () => {
    document.documentElement.style.overflow = "";
    setErrors({});
    setFail("");
    setBusy(false);
    onClose();
  };

  const download = async (lead: boolean) => {
    setBusy(true);
    setFail("");
    const ok = await printReport({
      lang,
      langs: rlang,
      file,
      preparedFor: prepared,
      // Close the dialog just before the print window opens.
      beforePrint: () => ref.current?.close(),
    });
    setBusy(false);
    if (!ok) {
      const other = lang === "en" ? c.langHi : c.langEn;
      setFail(c.loadFail(other));
      return;
    }
    logReport({ calc, lang: rlang, date: new Date().toISOString().slice(0, 10), lead });
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    if (!wantLead) return download(false);
    const f = new FormData(e.currentTarget);
    const name = String(f.get("lname") ?? "").trim();
    const mobile = cleanMobile(String(f.get("lmobile") ?? ""));
    const next: Err = {};
    if (!nameOk(name)) next.name = t.errName;
    if (!mobileOk(mobile)) next.mobile = t.errMobile;
    if (!f.get("lconsent")) next.consent = t.errConsent;
    setErrors(next);
    if (Object.keys(next).length) {
      const first = { name: "lname", mobile: "lmobile", consent: "lconsent" }[Object.keys(next)[0] as keyof Err];
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setBusy(true);
    await sendLead({
      name,
      mobile,
      email: "",
      state: "",
      interest: calc ? [CALC_INTEREST[calc]] : [],
      consent: true,
      kind: "pdf-report",
      context,
      ...leadMeta(lang),
    });
    await download(true);
  };

  const clearErr = (k: keyof Err) =>
    errors[k] &&
    setErrors((p) => {
      const r = { ...p };
      delete r[k];
      return r;
    });

  const langs: [ReportLang, string][] = [
    ["en", c.langEn],
    ["hi", c.langHi],
    ["both", c.langBoth],
  ];
  const field = "mt-1.5 h-12 w-full rounded-[14px] border bg-wash px-4 text-[16px] text-navy outline-none transition-colors focus:border-forest focus:bg-white";
  const primary =
    "inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-amber px-6 text-[16px] font-semibold text-navy shadow-[0_12px_26px_-14px_rgb(244_168_29/0.9)] transition-[transform,opacity] active:scale-[0.98] disabled:opacity-70";

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${uid}-t`}
      aria-describedby={`${uid}-d`}
      onClose={closed}
      onClick={(e) => {
        // A click on the backdrop (outside the card) closes it.
        if (e.target === e.currentTarget && !busy) e.currentTarget.close();
      }}
      className="no-print m-auto max-h-[calc(100dvh-24px)] w-[min(540px,calc(100vw-24px))] overflow-y-auto overscroll-contain rounded-[24px] bg-white p-0 text-navy shadow-[0_40px_90px_-40px_rgb(20_33_61/0.6)] backdrop:bg-navy/55 backdrop:backdrop-blur-[2px] open:animate-[ik-pop_220ms_cubic-bezier(0.16,1,0.3,1)]"
    >
      <style>{"@keyframes ik-pop{from{opacity:0;transform:translateY(10px) scale(.98)}}@media (prefers-reduced-motion:reduce){dialog{animation:none!important}}"}</style>
      <form noValidate onSubmit={submit} className="grid gap-5 p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h2 id={`${uid}-t`} className="font-display text-[1.35rem] font-semibold leading-tight tracking-[-0.01em] md:text-[1.5rem]">
              {c.dlTitle}
            </h2>
            <p id={`${uid}-d`} className="mt-1 text-[14px] leading-relaxed text-navy/60">
              {PDF_GATE === "lead" ? c.gateSub : c.dlSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={c.close}
            className="-mr-1 -mt-1 grid size-11 shrink-0 place-items-center rounded-full text-navy/60 transition-colors hover:bg-wash hover:text-navy"
          >
            <X size={20} weight="bold" />
          </button>
        </div>

        <div>
          <label htmlFor={`${uid}-p`} className="text-sm font-medium text-navy/75">
            {c.prepared} <span className="font-normal text-navy/50">{c.optional}</span>
          </label>
          <input
            id={`${uid}-p`}
            value={prepared}
            onChange={(e) => setPrepared(e.target.value)}
            maxLength={60}
            autoComplete="off"
            placeholder={c.preparedPh}
            className={`${field} border-line placeholder:text-navy/35`}
          />
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-navy/75">{c.reportLang}</legend>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {langs.map(([k, l]) => (
              <label
                key={k}
                lang={k === "hi" ? "hi" : undefined}
                className="inline-flex h-11 cursor-pointer select-none items-center justify-center rounded-full border border-line bg-wash px-3 text-[14.5px] font-semibold text-navy/80 transition-colors hover:border-forest/50 has-checked:border-forest has-checked:bg-forest has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest"
              >
                <input type="radio" name="rlang" value={k} checked={rlang === k} onChange={() => setRlang(k)} className="sr-only" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>

        {PDF_GATE !== "lead" && (
          <button type="button" disabled={busy} onClick={() => download(false)} className={primary}>
            <DownloadSimple size={20} weight="bold" />
            {busy && !wantLead ? c.preparing : c.now}
          </button>
        )}

        {PDF_GATE === "both" && (
          <div className="grid gap-3">
            <div className="flex items-center gap-3 text-[13px] text-navy/45" aria-hidden>
              <span className="h-px flex-1 bg-line" />
              {c.or}
              <span className="h-px flex-1 bg-line" />
            </div>
            <button
              type="button"
              aria-expanded={wantLead}
              aria-controls={`${uid}-lead`}
              onClick={() => setWantLead((v) => !v)}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-navy ring-1 ring-line transition-colors hover:ring-forest/40"
            >
              <PaperPlaneTilt size={18} weight="bold" className="text-forest" />
              {c.sendMe}
            </button>
          </div>
        )}

        {wantLead && (
          <div id={`${uid}-lead`} className="grid gap-3 rounded-[18px] bg-wash/70 p-4 ring-1 ring-line">
            {PDF_GATE === "both" && <p className="text-[13.5px] leading-relaxed text-navy/65">{c.sendMeSub}</p>}
            <div>
              <label htmlFor={`${uid}-n`} className="text-sm font-medium text-navy/75">
                {t.name}
              </label>
              <input
                id={`${uid}-n`}
                name="lname"
                autoComplete="name"
                defaultValue={prepared}
                onChange={() => clearErr("name")}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? `${uid}-en` : undefined}
                className={`${field} bg-white ${errors.name ? "border-risk" : "border-line"}`}
              />
              {errors.name && <ErrLine id={`${uid}-en`}>{errors.name}</ErrLine>}
            </div>
            <div>
              <label htmlFor={`${uid}-m`} className="text-sm font-medium text-navy/75">
                {t.mobile}
              </label>
              <div
                className={`mt-1.5 flex h-12 items-center rounded-[14px] border bg-white transition-colors focus-within:border-forest ${
                  errors.mobile ? "border-risk" : "border-line"
                }`}
              >
                <span className="tabular border-r border-line px-3.5 text-[15px] font-semibold text-navy/70">+91</span>
                <input
                  id={`${uid}-m`}
                  name="lmobile"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={11}
                  onChange={() => clearErr("mobile")}
                  aria-invalid={!!errors.mobile}
                  aria-describedby={errors.mobile ? `${uid}-em` : undefined}
                  className="tabular h-full w-full min-w-0 bg-transparent px-3.5 text-[16px] text-navy outline-none"
                />
              </div>
              {errors.mobile && <ErrLine id={`${uid}-em`}>{errors.mobile}</ErrLine>}
            </div>
            <div>
              <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-navy/70">
                <input
                  type="checkbox"
                  name="lconsent"
                  onChange={() => clearErr("consent")}
                  aria-invalid={!!errors.consent}
                  aria-describedby={errors.consent ? `${uid}-ec` : undefined}
                  className="mt-0.5 size-5 shrink-0 accent-[#0f7a52]"
                />
                <span>
                  {t.consent}{" "}
                  <a href={`/${lang}#privacy`} className="font-semibold text-forest underline underline-offset-2">
                    {t.privacy}
                  </a>
                </span>
              </label>
              {errors.consent && <ErrLine id={`${uid}-ec`}>{errors.consent}</ErrLine>}
            </div>
            <button type="submit" disabled={busy} className={primary}>
              <DownloadSimple size={20} weight="bold" />
              {busy ? (PDF_GATE === "lead" ? c.preparing : t.sending) : PDF_GATE === "lead" ? c.dl : c.sendAndDl}
            </button>
          </div>
        )}

        <p role="status" aria-live="polite" className={fail ? "rounded-[14px] bg-[#fdf3f2] p-3 text-[13.5px] font-medium text-risk" : "sr-only"}>
          {fail || (busy ? c.preparing : "")}
        </p>
      </form>
    </dialog>
  );
}

function ErrLine({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-1.5 text-[13px] font-medium text-risk">
      {children}
    </p>
  );
}
