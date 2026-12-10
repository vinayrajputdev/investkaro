"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { WhatsappLogo } from "@phosphor-icons/react";
import type { Dict, Locale } from "@/i18n";
import { CONTACT } from "@/i18n";

const COOKIE_KEY = "ik-cookie-ok";

/** Floating WhatsApp button (brief G-04) and essential-only cookie note (R-11). */
export default function Floaters({ lang, wa, cookie }: { lang: Locale; wa: Dict["wa"]; cookie: Dict["cookie"] }) {
  const [showCookie, setShowCookie] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    // localStorage is read after hydration so server and client HTML match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowCookie(!localStorage.getItem(COOKIE_KEY));
  }, []);

  const href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(wa.message)}`;

  return (
    <>
      <motion.a
        href={href}
        target="_blank"
        rel="noopener"
        aria-label={wa.label}
        onHoverStart={() => setHover(true)}
        onHoverEnd={() => setHover(false)}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 2.4, type: "spring", stiffness: 260, damping: 18 }}
        className="fixed bottom-5 right-5 z-30 flex h-14 items-center gap-2 overflow-hidden rounded-full bg-[#25D366] pl-4 pr-4 text-white ring-4 ring-white shadow-[0_18px_40px_-16px_rgb(37_211_102/0.9)] md:bottom-7 md:right-7"
      >
        <WhatsappLogo size={26} weight="fill" />
        <AnimatePresence>
          {hover && (
            <motion.span
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="whitespace-nowrap pr-1 text-sm font-semibold text-[#06361b]"
            >
              {wa.label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.a>

      <AnimatePresence>
        {showCookie && (
          <motion.div
            role="region"
            aria-label="Cookies"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ delay: 1.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-5 left-5 z-30 flex max-w-[calc(100vw-7rem)] items-center gap-3 rounded-full bg-white py-2 pl-5 pr-2 text-sm text-navy shadow-[0_18px_40px_-20px_rgb(20_33_61/0.5)] md:bottom-7 md:left-7"
          >
            <span className="line-clamp-2">
              {cookie.text}{" "}
              <a href={`/${lang}#privacy`} className="font-semibold text-forest underline underline-offset-2">
                {cookie.more}
              </a>
            </span>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem(COOKIE_KEY, "1");
                setShowCookie(false);
              }}
              className="h-10 shrink-0 rounded-full bg-navy px-4 font-semibold text-white transition-transform active:scale-95"
            >
              {cookie.ok}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
