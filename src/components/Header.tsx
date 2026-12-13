"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Bank, CaretDown, ChartLineUp, Coins, ListMagnifyingGlass, ShieldCheck, FacebookLogo, InstagramLogo, List, Phone, Scales, Target, TrendUp, WhatsappLogo, X, YoutubeLogo } from "@phosphor-icons/react";
import type { Dict, Locale } from "@/i18n";
import { CONTACT, LANG_COOKIE } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import { SOCIAL, siteText } from "@/i18n/site";
import { Magnetic } from "./motion";
import { CALCS } from "./calc/registry";

const CALC_ICONS = { planner: ChartLineUp, goal: Target, inflation: TrendUp, compare: Scales, fixed: Bank } as const;
const SERVICE_ICONS = { funds: Coins, shield: ShieldCheck, review: ListMagnifyingGlass } as const;
type MenuItem = { href: string; label: string; line: string; Icon: typeof ChartLineUp };

export default function Header({ lang, t }: { lang: Locale; t: Dict["nav"] }) {
  const path = usePathname() ?? `/${lang}`;
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  useMotionValueEvent(scrollY, "change", (v) => setSolid(v > 24));

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  // Same page in the other language (brief L-02). Hash is kept.
  const swap = (to: Locale) => path.replace(/^\/(en|hi)(?=\/|$)/, `/${to}`);
  const remember = (to: Locale) => {
    document.cookie = `${LANG_COOKIE}=${to}; path=/; max-age=31536000; samesite=lax`;
  };

  const cp = calcPagesText[lang];
  const calcs = CALCS.map((k) => ({
    href: `/${lang}/calculators/${cp[k].slug}`,
    label: cp[k].name,
    line: cp[k].line,
    Icon: CALC_ICONS[k],
  }));
  const sp = siteText[lang].services;
  const services = sp.list.map((s) => ({
    href: `/${lang}/services/${s.slug}`,
    label: s.name,
    line: s.menuLine,
    Icon: SERVICE_ICONS[s.icon],
  }));
  type NavLink = { href: string; label: string; menu?: MenuItem[]; section?: string };
  const links: NavLink[] = [
    { href: `/${lang}#services`, label: sp.menu, menu: services, section: "/services/" },
    { href: `/${lang}#calculator`, label: t.calculators, menu: calcs, section: "/calculators/" },
    { href: `/${lang}/about`, label: t.about },
    { href: `/${lang}#learn`, label: t.learn },
  ];
  const contactHref = `/${lang}/contact`;
  const linkCls = `group relative rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${solid ? "text-navy/80 hover:text-navy" : "text-white/85 hover:text-white"}`;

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

        {/* AMFI's investor campaign mark, linked to its official website (client feedback 13 Dec). */}
        <a
          href="https://www.mutualfundssahihai.com/"
          target="_blank"
          rel="noopener"
          aria-label={t.sahiHai}
          title={t.sahiHai}
          className={`grid size-10 shrink-0 place-items-center rounded-[10px] bg-white p-1 transition-[transform,box-shadow] hover:-translate-y-0.5 md:size-11 ${solid ? "ring-1 ring-line" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logos/mfsh-mark.png" alt="Mutual Funds Sahi Hai" width={180} height={180} className="size-full" />
        </a>

        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) =>
            l.menu ? (
              <CalcMenu key={l.href} label={l.label} items={l.menu} className={linkCls} solid={solid} active={!!l.section && path.includes(l.section)} />
            ) : (
            <a
              key={l.href}
              href={l.href}
              className={linkCls}
            >
              {l.label}
              <span className={`absolute inset-x-4 bottom-1.5 h-[2px] origin-left scale-x-0 rounded-full ${solid ? "bg-forest" : "bg-leaf"} transition-transform duration-300 ease-out group-hover:scale-x-100`} />
            </a>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-1 xl:gap-3">
          <a
            href={CONTACT.phoneHref}
            aria-label={`${t.callUs} ${CONTACT.phone}`}
            className={`tabular hidden items-center gap-2 whitespace-nowrap rounded-full px-2 text-[15px] font-semibold transition-colors xl:inline-flex ${solid ? "text-navy hover:text-forest" : "text-white hover:text-leaf"}`}
          >
            <span className={`grid size-8 place-items-center rounded-full ${solid ? "bg-forest/10 text-forest" : "bg-white/15 text-leaf"}`}>
              <Phone size={16} weight="fill" />
            </span>
            {CONTACT.phone}
          </a>
          <a
            href={CONTACT.phoneHref}
            aria-label={`${t.callUs} ${CONTACT.phone}`}
            className={`grid size-10 place-items-center rounded-full xl:hidden ${solid ? "bg-forest/10 text-forest" : "bg-white/15 text-leaf"}`}
          >
            <Phone size={18} weight="fill" />
          </a>
          <LangToggle lang={lang} label={t.langLabel} swap={swap} remember={remember} dark={!solid} />
          <Magnetic className="hidden sm:inline-flex">
            <a
              href={contactHref}
              aria-current={path.endsWith("/contact") ? "page" : undefined}
              className="inline-flex h-12 items-center whitespace-nowrap rounded-full bg-forest px-6 text-[15px] font-semibold text-white shadow-[0_10px_24px_-12px_rgb(15_122_82/0.75)] transition-transform active:scale-[0.97]"
            >
              {t.contact}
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
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-brand p-6 text-navy lg:hidden"
            initial={{ clipPath: "circle(0% at 92% 6%)" }}
            animate={{ clipPath: "circle(150% at 92% 6%)" }}
            exit={{ clipPath: "circle(0% at 92% 6%)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-white.svg" alt="InvestKaro" className="h-12 w-auto drop-shadow-[0_2px_10px_rgb(14_24_46/0.35)]" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-12 place-items-center rounded-full bg-white text-navy shadow-lg"
                aria-label={t.close}
              >
                <X size={24} weight="bold" />
              </button>
            </div>
            <nav className="mt-8 flex flex-col" aria-label="Mobile">
              {[...links, { href: contactHref, label: t.contact }].map((l, i) =>
                l.menu ? (
                  <motion.div
                    key={l.href}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <button
                      type="button"
                      aria-expanded={openMenu === l.href}
                      aria-controls={`mobile-menu-${i}`}
                      onClick={() => setOpenMenu((o) => (o === l.href ? null : l.href))}
                      className="flex w-full items-center justify-between py-2 text-left font-display text-[26px] font-semibold tracking-tight"
                    >
                      {l.label}
                      <CaretDown size={20} weight="bold" className={`transition-transform duration-300 ${openMenu === l.href ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {openMenu === l.href && (
                        <motion.div
                          id={`mobile-menu-${i}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-col pb-2 pl-4">
                            {l.menu.map((c) => (
                              <Link
                                key={c.href}
                                href={c.href}
                                onClick={() => setOpen(false)}
                                className="py-1.5 text-[17px] font-medium text-navy/80"
                              >
                                {c.label}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ) : (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="py-2 font-display text-[26px] font-semibold tracking-tight"
                >
                  {l.label}
                </motion.a>
                ),
              )}
            </nav>

            {/* Contact and social, pinned to the bottom of the menu. */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mt-auto grid gap-2.5 pt-6"
            >
              <a
                href={CONTACT.phoneHref}
                className="flex items-center gap-3 rounded-[16px] bg-white/90 p-2.5 font-semibold text-navy"
              >
                <span className="grid size-9 place-items-center rounded-full bg-navy text-white">
                  <Phone size={18} weight="fill" />
                </span>
                <span className="tabular text-base">{CONTACT.phone}</span>
              </a>
              <a
                href={`https://wa.me/${CONTACT.whatsapp}`}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-3 rounded-[16px] bg-white/90 p-2.5 font-semibold text-navy"
              >
                <span className="grid size-9 place-items-center rounded-full bg-[#25D366] text-white">
                  <WhatsappLogo size={20} weight="fill" />
                </span>
                <span className="text-base">WhatsApp</span>
              </a>
              <div className="mt-1.5 flex gap-2.5">
                {[
                  { I: YoutubeLogo, l: "YouTube", h: SOCIAL.youtube },
                  { I: InstagramLogo, l: "Instagram", h: SOCIAL.instagram },
                  { I: FacebookLogo, l: "Facebook", h: SOCIAL.facebook },
                ].map(({ I, l, h }) => (
                  <a key={l} href={h} target="_blank" rel="noopener" aria-label={l} className="grid size-11 place-items-center rounded-full bg-navy text-white">
                    <I size={20} weight="fill" />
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

function CalcMenu({
  label,
  items,
  className,
  solid,
  active,
}: {
  label: string;
  items: MenuItem[];
  className: string;
  solid: boolean;
  active: boolean;
}) {
  const [show, setShow] = useState(false);
  const mouse = useRef(false);
  return (
    <div
      className="relative"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setShow(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setShow(false);
      }}
    >
      <button
        type="button"
        aria-expanded={show}
        aria-haspopup="true"
        // Mouse users already opened it on hover; a click must not close it again.
        onPointerDown={(e) => (mouse.current = e.pointerType === "mouse")}
        onKeyDown={() => (mouse.current = false)}
        onClick={() => setShow((v) => (mouse.current ? true : !v))}
        className={`${className} inline-flex items-center gap-1.5`}
      >
        {label}
        <CaretDown size={14} weight="bold" className={`transition-transform duration-300 ${show ? "rotate-180" : ""}`} />
        <span className={`absolute inset-x-4 bottom-1.5 h-[2px] origin-left rounded-full ${solid ? "bg-forest" : "bg-leaf"} transition-transform duration-300 ease-out ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
      </button>
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-1/2 top-full z-50 w-[380px] -translate-x-1/2 origin-top pt-3"
          >
            <div className="rounded-[22px] border border-line bg-white p-2 shadow-[0_30px_60px_-24px_rgb(20_33_61/0.4)]">
              {items.map((c) => (
                <Link
                  key={c.href}
                  href={c.href}
                  onClick={() => setShow(false)}
                  className="group/item flex items-start gap-3.5 rounded-[16px] p-3 transition-colors hover:bg-wash focus-visible:bg-wash"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-navy text-leaf transition-colors group-hover/item:bg-forest group-hover/item:text-white">
                    <c.Icon size={24} weight="duotone" />
                  </span>
                  <span>
                    <span className="block text-[15.5px] font-semibold text-navy">{c.label}</span>
                    <span className="mt-0.5 block text-[13.5px] leading-snug text-navy/60">{c.line}</span>
                  </span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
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
    <div role="group" aria-label={label} className="flex h-12 items-center">
      {opts.map((o, i) => {
        const active = o.id === lang;
        return (
          <span key={o.id} className="flex items-center">
          {i > 0 && <span aria-hidden className={`h-4 w-px ${dark ? "bg-white/30" : "bg-navy/20"}`} />}
          <Link
            key={o.id}
            href={swap(o.id)}
            scroll={false}
            onClick={() => remember(o.id)}
            hrefLang={o.id}
            aria-current={active ? "true" : undefined}
            className={`grid h-10 min-w-10 place-items-center px-2 text-sm transition-colors ${
              active
                ? `font-bold underline decoration-2 underline-offset-[6px] ${dark ? "text-white decoration-leaf" : "text-navy decoration-forest"}`
                : `font-medium ${dark ? "text-white/60 hover:text-white" : "text-navy/50 hover:text-navy"}`
            }`}
          >
            {o.text}
          </Link>
          </span>
        );
      })}
    </div>
  );
}
