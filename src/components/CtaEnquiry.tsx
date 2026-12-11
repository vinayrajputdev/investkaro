"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CheckCircle, Phone, X } from "@phosphor-icons/react";
import type { Dict, Locale } from "@/i18n";
import { CONTACT } from "@/i18n";
import { Reveal } from "./motion";
import { cityOk, cleanMobile, emailOk, leadMeta, mobileOk, nameOk, readUtm, sendLead } from "@/lib/lead";

type Field = "name" | "mobile" | "email" | "city" | "interest" | "consent";
const ease = [0.16, 1, 0.3, 1] as const;

// Short form for home, articles and calculators (brief A-07, G-01: name,
// mobile, city, interest, consent), G-07 honeypot.
export default function CtaEnquiry({ lang, t }: { lang: Locale; t: Dict["cta"] }) {
  const reduce = !!useReducedMotion();
  const reduceRef = useRef(reduce);
  useEffect(() => {
    reduceRef.current = reduce;
  }, [reduce]);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  // "Discuss this plan" on a calculator result: what the enquiry is about (brief D-11, E-10).
  const [context, setContext] = useState("");

  // Remember the landing page's UTM tags before the visitor moves on.
  useEffect(() => {
    readUtm();
  }, []);

  // "Enquire" links pre-select an interest (brief C-01): from another page with
  // ?interest=<key>, on this page with a data-interest attribute on the link.
  // A data-context attribute on the same link adds an "About: ..." line (brief D-11).
  const formRef = useRef<HTMLFormElement | null>(null);
  const tick = useCallback((form: HTMLFormElement, keys: string[]) => {
    form.querySelectorAll<HTMLInputElement>('input[name="interest"]').forEach((i) => {
      if (keys.includes(i.value)) i.checked = true;
    });
  }, []);
  const preselect = useCallback(
    (form: HTMLFormElement | null) => {
      formRef.current = form;
      const want = form && new URLSearchParams(window.location.search).get("interest");
      if (want) tick(form, want.split(","));
    },
    [tick],
  );
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-interest], [data-context]");
      if (!el) return;
      if (el.dataset.context && formRef.current) {
        setContext(el.dataset.context);
        // Go to the form itself (on phones it sits a screen below #talk) so the visitor sees the line.
        e.preventDefault();
        (formRef.current.closest("[data-form-card]") ?? formRef.current).scrollIntoView({ block: "start", behavior: reduceRef.current ? "auto" : "smooth" });
      }
      const key = el.dataset.interest;
      if (!key || !formRef.current) return;
      tick(formRef.current, [key]);
      setErrors((prev) => {
        const rest = { ...prev };
        delete rest.interest;
        return rest;
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [tick]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("company")) return; // honeypot
    const name = String(f.get("name") ?? "").trim();
    const mobile = cleanMobile(String(f.get("mobile") ?? ""));
    const city = String(f.get("city") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const interest = f.getAll("interest").map(String);
    const next: Partial<Record<Field, string>> = {};
    if (!nameOk(name)) next.name = t.errName;
    if (!mobileOk(mobile)) next.mobile = t.errMobile;
    if (!emailOk(email)) next.email = t.errEmail;
    if (!cityOk(city)) next.city = t.errCity;
    if (!interest.length) next.interest = t.errInterest;
    if (!f.get("consent")) next.consent = t.errConsent;
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setState("sending");
    await sendLead({
      name,
      mobile,
      email,
      city,
      interest,
      consent: true,
      kind: "enquiry",
      context: context || undefined,
      ...leadMeta(lang),
    });
    setContext("");
    setState("done");
  };

  return (
    <section id="talk" className="group/cta relative isolate scroll-mt-24 overflow-hidden bg-navy text-white">
      {/* Mixkit clip 6472: three generations walking at sunset, in silhouette. */}
      <BgVideo reduce={reduce} />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 aspect-video bg-[linear-gradient(180deg,rgb(14_24_46/0.35)_0%,rgb(14_24_46/0.55)_60%,#14213d_100%)] transition-colors lg:inset-0 lg:aspect-auto duration-700 lg:bg-[linear-gradient(90deg,rgb(14_24_46/0.85)_0%,rgb(14_24_46/0.45)_48%,rgb(14_24_46/0.05)_100%)] lg:group-focus-within/cta:bg-[linear-gradient(90deg,rgb(14_24_46/0.92)_0%,rgb(14_24_46/0.8)_48%,rgb(14_24_46/0.7)_100%)]"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 hidden h-40 bg-gradient-to-t from-navy to-transparent lg:block" />

      <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-6 pb-20 pt-[42vw] sm:pt-[38vw] md:px-10 md:py-36 lg:pt-36 lg:grid-cols-[1fr_minmax(0,500px)] lg:gap-20">
        <Reveal>
          <h2 className="font-display max-w-[15ch] text-balance text-[2.3rem] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[3rem] md:text-[3.9rem]">
            {t.title}
          </h2>
          <p className="mt-6 max-w-[40ch] text-[18px] leading-relaxed text-white/80 md:text-[20px]">{t.sub}</p>

          <div className="mt-12 border-t border-white/15 pt-8">
            <p className="font-display text-[1.5rem] font-semibold leading-tight text-white md:text-[1.9rem]">{t.callTitle}</p>
            <p className="mt-2 text-[16px] text-white/65">{t.callSub}</p>
            <a
              href={CONTACT.phoneHref}
              className="group mt-5 inline-flex items-center gap-3 whitespace-nowrap md:gap-4"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-leaf text-navy shadow-[0_0_0_6px_rgb(75_211_79/0.18)] transition-transform duration-300 group-hover:scale-105 md:size-16 md:shadow-[0_0_0_8px_rgb(75_211_79/0.18)]">
                <Phone weight="fill" className="size-5 md:size-7" />
              </span>
              <span className="font-display tabular text-[1.6rem] font-semibold tracking-[-0.01em] text-white underline-offset-8 group-hover:underline sm:text-[2rem] md:text-[2.75rem]">
                {CONTACT.phone}
              </span>
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.12} y={40}>
          <div className="relative">
            <div aria-hidden className="absolute -inset-8 rounded-[48px] bg-leaf/25 blur-[60px] transition-opacity duration-700 group-focus-within/cta:opacity-100 lg:opacity-70" />
            {/* turning colour border */}
            <div className="relative overflow-hidden rounded-[30px] p-[3px] shadow-[0_50px_100px_-40px_rgb(0_0_0/0.7)]">
              <motion.div
                aria-hidden
                className="absolute left-1/2 top-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,#4bd34f,#4f98e5,#f4a81d,#4bd34f)]"
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              />
              <div data-form-card className="relative scroll-mt-24 rounded-[27px] bg-white p-5 text-navy md:p-10">
                <div className="mb-5 text-center md:mb-7">
                  <h3 className="font-display text-[1.5rem] font-semibold leading-tight md:text-[2rem]">{t.formTitle}</h3>
                  <p className="mt-1 text-[14px] text-navy/60 md:mt-1.5 md:text-[15px]">{t.formSub}</p>
                </div>
              <AnimatePresence mode="wait" initial={false}>
                {state === "done" ? (
                  <motion.div
                    key="done"
                    role="status"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, ease }}
                    className="flex min-h-[360px] flex-col items-center justify-center text-center"
                  >
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                      className="grid size-16 place-items-center rounded-full bg-moss text-forest"
                    >
                      <CheckCircle size={34} weight="fill" />
                    </motion.span>
                    <p className="font-display mt-5 max-w-[26ch] text-xl font-semibold text-navy">{t.thanks}</p>
                    <button
                      type="button"
                      onClick={() => setState("idle")}
                      className="mt-6 text-sm font-semibold text-forest underline-offset-4 hover:underline"
                    >
                      {t.again}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    ref={preselect}
                    noValidate
                    onSubmit={submit}
                    // A field's error goes as soon as the visitor edits that field.
                    onChange={(e) => {
                      const el: EventTarget = e.target;
                      if (!(el instanceof HTMLInputElement)) return;
                      const n = el.name as Field;
                      if (!errors[n]) return;
                      setErrors((prev) => {
                        const rest = { ...prev };
                        delete rest[n];
                        return rest;
                      });
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid gap-3 md:gap-4"
                  >
                    <div aria-live="polite" className={context ? "" : "-mt-3 md:-mt-4"}>
                      {context && (
                        <p className="flex items-start gap-2 rounded-[14px] bg-moss px-3.5 py-2.5 text-[13.5px] leading-snug text-navy">
                          <span className="flex-1">
                            <b className="font-semibold text-forest">{t.about}:</b> {context}
                          </span>
                          <button
                            type="button"
                            onClick={() => setContext("")}
                            aria-label={`${t.aboutRemove}: ${context}`}
                            className="-my-1.5 -mr-1.5 grid size-9 shrink-0 place-items-center rounded-full text-navy/55 transition-colors hover:bg-white hover:text-navy"
                          >
                            <X size={16} weight="bold" />
                          </button>
                        </p>
                      )}
                    </div>
                    <Input name="name" label={t.name} autoComplete="name" error={errors.name} />
                    <div>
                      <label htmlFor="f-mobile" className="text-sm font-medium text-navy/75">
                        {t.mobile}
                      </label>
                      <div
                        className={`mt-1.5 flex h-12 items-center md:h-13 rounded-[14px] border bg-wash transition-colors focus-within:border-forest focus-within:bg-white ${
                          errors.mobile ? "border-risk" : "border-line"
                        }`}
                      >
                        <span className="tabular border-r border-line px-3.5 text-[15px] font-semibold text-navy/70">+91</span>
                        <input
                          id="f-mobile"
                          name="mobile"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          maxLength={11}
                          aria-invalid={!!errors.mobile}
                          aria-describedby={errors.mobile ? "e-mobile" : undefined}
                          className="tabular h-full w-full bg-transparent px-3.5 text-[16px] text-navy outline-none"
                        />
                      </div>
                      {errors.mobile && <Err id="e-mobile">{errors.mobile}</Err>}
                    </div>
                    <Input name="email" type="email" label={t.email} autoComplete="email" error={errors.email} />
                    <Input name="city" label={t.city} autoComplete="address-level2" list="f-city-list" error={errors.city} />
                    <datalist id="f-city-list">
                      {t.places.map((p) => (
                        <option key={p} value={p} />
                      ))}
                    </datalist>

                    <fieldset aria-describedby={errors.interest ? "e-interest" : undefined}>
                      <legend className="text-sm font-medium text-navy/75">
                        {t.interest} <span className="font-normal text-navy/50">{t.interestHint}</span>
                      </legend>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {t.interests.map((o) => (
                          <label
                            key={o.key}
                            className={`inline-flex h-11 cursor-pointer select-none items-center rounded-full border bg-wash px-4 text-[14px] font-medium text-navy/80 transition-colors hover:border-forest/50 has-checked:border-forest has-checked:bg-forest has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest ${
                              errors.interest ? "border-risk" : "border-line"
                            }`}
                          >
                            <input
                              type="checkbox"
                              name="interest"
                              value={o.key}
                              aria-invalid={!!errors.interest}
                              className="peer sr-only"
                            />
                            <Check aria-hidden weight="bold" className="-ml-0.5 mr-1.5 hidden size-4 peer-checked:inline" />
                            {o.label}
                          </label>
                        ))}
                      </div>
                      {errors.interest && <Err id="e-interest">{errors.interest}</Err>}
                    </fieldset>

                    {/* honeypot: hidden from people, filled by bots */}
                    <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

                    <div>
                      <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-navy/70">
                        <input
                          type="checkbox"
                          name="consent"
                          aria-invalid={!!errors.consent}
                          aria-describedby={errors.consent ? "e-consent" : undefined}
                          className="mt-0.5 size-5 shrink-0 accent-[#0f7a52]"
                        />
                        <span>
                          {t.consent}{" "}
                          <a href={`/${lang}#privacy`} className="font-semibold text-forest underline underline-offset-2">
                            {t.privacy}
                          </a>
                        </span>
                      </label>
                      {errors.consent && <Err id="e-consent">{errors.consent}</Err>}
                    </div>

                    <button
                      type="submit"
                      disabled={state === "sending"}
                      className="mt-1 inline-flex h-13 items-center justify-center rounded-full bg-amber px-6 text-[16px] font-semibold text-navy shadow-[0_12px_26px_-14px_rgb(244_168_29/0.9)] transition-[transform,opacity] hover:brightness-[1.03] active:scale-[0.98] disabled:opacity-70"
                    >
                      {state === "sending" ? t.sending : t.send}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Background clip, loaded only when the section comes near. */
function BgVideo({ reduce }: { reduce: boolean }) {
  const v = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSrc("/media/cta-family.mp4");
          io.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (reduce) v.current?.pause();
  }, [reduce, src]);
  return (
    <video
      ref={v}
      aria-hidden
      className="absolute inset-x-0 top-0 -z-20 aspect-video w-full object-cover lg:inset-0 lg:aspect-auto lg:size-full"
      src={src}
      poster="/photos/cta-poster.webp"
      autoPlay={!reduce}
      muted
      loop
      playsInline
      preload="none"
    />
  );
}

function Input({
  name,
  label,
  autoComplete,
  error,
  list,
  type = "text",
}: {
  name: string;
  label: string;
  autoComplete: string;
  error?: string;
  list?: string;
  type?: string;
}) {
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-navy/75">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        list={list}
        aria-invalid={!!error}
        aria-describedby={error ? `e-${name}` : undefined}
        className={`mt-1.5 h-12 w-full rounded-[14px] md:h-13 border bg-wash px-4 text-[16px] text-navy outline-none transition-colors focus:border-forest focus:bg-white ${
          error ? "border-risk" : "border-line"
        }`}
      />
      {error && <Err id={`e-${name}`}>{error}</Err>}
    </div>
  );
}

function Err({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-1.5 text-[13px] font-medium text-risk">
      {children}
    </p>
  );
}
