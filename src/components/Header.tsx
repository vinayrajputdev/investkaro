"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { FacebookLogo, InstagramLogo, LinkedinLogo, List, Phone, WhatsappLogo, X, YoutubeLogo } from "@phosphor-icons/react";
import type { Dict, Locale } from "@/i18n";
import { CONTACT, LANG_COOKIE } from "@/i18n";
import { Magnetic } from "./motion";

export default function Header({ lang, t }: { lang: Locale; t: Dict["nav"] }) {
  const path = usePathname() ?? `/${lang}`;
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setSolid(v > 24));

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  // Same page in the other language (brief L-02). Hash is kept.
  const swap = (to: Locale) => path.replace(/^\/(en|hi)(?=\/|$)/, `/${to}`);
  const remember = (to: Locale) => {
    document.cookie = `${LANG_COOKIE}=${to}; path=/; max-age=31536000; samesite=lax`;
  };

  const links = [
    { href: `/${lang}#services`, label: t.services },
    { href: `/${lang}#calculator`, label: t.calculators },
    { href: `/${lang}#how`, label: t.about },
    { href: `/${lang}#learn`, label: t.learn },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-5">
      <div
        className={`mx-auto flex h-16 max-w-[1320px] items-center gap-3 rounded-full pl-4 pr-2 md:gap-6 md:pl-5 transition-[background-color,box-shadow,backdrop-filter] duration-500 md:h-[68px] md:pl-7 ${
          solid
            ? "bg-white/95 shadow-[0_12px_40px_-18px_rgb(20_33_61/0.35)] ring-1 ring-white/60 backdrop-blur-xl"
            : "bg-white/0"
        }`}
      >
        <Link href={`/${lang}`} aria-label="InvestKaro home" className="relative grid w-11 shrink-0 overflow-hidden md:w-auto">
          {/* Both logos load once with the page and crossfade, so scrolling never refetches an image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-white.svg"
            alt="InvestKaro"
            width={200}
            height={54}
            fetchPriority="high"
            className={`col-start-1 row-start-1 h-11 w-auto max-w-none transition-opacity duration-300 md:h-[52px] ${solid ? "opacity-0" : "opacity-100"}`}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-color.svg"
            alt=""
            aria-hidden
            width={200}
            height={54}
            fetchPriority="high"
            className={`col-start-1 row-start-1 h-11 w-auto max-w-none transition-opacity duration-300 md:h-[52px] ${solid ? "opacity-100" : "opacity-0"}`}
          />
        </Link>

        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`group relative rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${solid ? "text-navy/80 hover:text-navy" : "text-white/85 hover:text-white"}`}
            >
              {l.label}
              <span className={`absolute inset-x-4 bottom-1.5 h-[2px] origin-left scale-x-0 rounded-full ${solid ? "bg-forest" : "bg-leaf"} transition-transform duration-300 ease-out group-hover:scale-x-100`} />
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <LangToggle lang={lang} label={t.langLabel} swap={swap} remember={remember} dark={!solid} />
          <Magnetic className="hidden sm:inline-flex">
            <a
              href={`/${lang}#talk`}
              className="inline-flex h-12 items-center rounded-full bg-amber px-6 text-[15px] font-semibold text-navy shadow-[0_10px_24px_-12px_rgb(244_168_29/0.9)] transition-transform active:scale-[0.97]"
            >
              {t.talk}
            </a>
          </Magnetic>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={`grid size-12 place-items-center rounded-full lg:hidden ${solid ? "text-navy" : "text-white"}`}
            aria-label={t.menu}
          >
            <List size={26} weight="bold" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col bg-brand p-6 text-navy lg:hidden"
            initial={{ clipPath: "circle(0% at 92% 6%)" }}
            animate={{ clipPath: "circle(150% at 92% 6%)" }}
            exit={{ clipPath: "circle(0% at 92% 6%)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-white.svg" alt="InvestKaro" className="h-14 w-auto drop-shadow-[0_2px_10px_rgb(14_24_46/0.35)]" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-12 place-items-center rounded-full bg-white text-navy shadow-lg"
                aria-label={t.close}
              >
                <X size={24} weight="bold" />
              </button>
            </div>
            <nav className="mt-12 flex flex-col gap-2" aria-label="Mobile">
              {[...links, { href: `/${lang}#talk`, label: t.talk }].map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display text-4xl font-semibold tracking-tight"
                >
                  {l.label}
                </motion.a>
              ))}
            </nav>

            {/* Contact and social, pinned to the bottom of the menu. */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mt-auto grid gap-3"
            >
              <a
                href={CONTACT.phoneHref}
                className="flex items-center gap-3 rounded-[18px] bg-white/90 p-3 font-semibold text-navy"
              >
                <span className="grid size-10 place-items-center rounded-full bg-navy text-white">
                  <Phone size={20} weight="fill" />
                </span>
                <span className="tabular text-lg">{CONTACT.phone}</span>
              </a>
              <a
                href={`https://wa.me/${CONTACT.whatsapp}`}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-3 rounded-[18px] bg-white/90 p-3 font-semibold text-navy"
              >
                <span className="grid size-10 place-items-center rounded-full bg-[#25D366] text-white">
                  <WhatsappLogo size={22} weight="fill" />
                </span>
                <span className="text-lg">WhatsApp</span>
              </a>
              {/* CONFIRM WITH CLIENT: social profile URLs (same placeholders as the footer). */}
              <div className="mt-3 flex gap-3">
                {[
                  { I: YoutubeLogo, l: "YouTube" },
                  { I: InstagramLogo, l: "Instagram" },
                  { I: FacebookLogo, l: "Facebook" },
                  { I: LinkedinLogo, l: "LinkedIn" },
                ].map(({ I, l }) => (
                  <a key={l} href="#" aria-label={l} className="grid size-12 place-items-center rounded-full bg-navy text-white">
                    <I size={22} weight="fill" />
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function LangToggle({
  lang,
  label,
  swap,
  remember,
  dark,
}: {
  lang: Locale;
  label: string;
  swap: (l: Locale) => string;
  remember: (l: Locale) => void;
  dark: boolean;
}) {
  const opts: { id: Locale; text: string }[] = [
    { id: "en", text: "EN" },
    { id: "hi", text: "हिं" },
  ];
  return (
    <div role="group" aria-label={label} className={`relative flex h-12 items-center rounded-full p-1 ${dark ? "bg-white/12 ring-1 ring-white/20 backdrop-blur-md" : "bg-navy/[0.06]"}`}>
      {opts.map((o) => {
        const active = o.id === lang;
        return (
          <Link
            key={o.id}
            href={swap(o.id)}
            scroll={false}
            onClick={() => remember(o.id)}
            hrefLang={o.id}
            aria-current={active ? "true" : undefined}
            className={`relative z-10 grid h-10 min-w-11 place-items-center rounded-full px-3 text-sm font-semibold transition-colors ${
              active ? "text-white" : dark ? "text-white/75 hover:text-white" : "text-navy/70 hover:text-navy"
            }`}
          >
            {active && (
              <motion.span
                layoutId="lang-pill"
                className="absolute inset-0 -z-10 rounded-full bg-forest"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            {o.text}
          </Link>
        );
      })}
    </div>
  );
}
