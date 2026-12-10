import en, { type Dict } from "./en";
import hi from "./hi";

export const locales = ["en", "hi"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LANG_COOKIE = "ik-lang";

export const hasLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

const dicts: Record<Locale, Dict> = { en, hi };
export const getDict = (l: Locale): Dict => dicts[l];
export type { Dict };

// Contact details from the visiting card. WhatsApp assumed to be the same
// number until InvestKaro confirms (brief open item 2).
export const CONTACT = {
  phone: "+91 88660 45649",
  phoneHref: "tel:+918866045649",
  whatsapp: "918866045649",
};
