import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Archivo, Noto_Sans_Devanagari, Poppins } from "next/font/google";
import { getDict, hasLocale, locales } from "@/i18n";
import "../globals.css";

// next/font downloads these at build time and serves them from our own
// origin, so there is no third-party font request (brief 4.2).
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
});
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });
const deva = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-deva",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = getDict(lang);
  return {
    title: d.meta.title,
    description: d.meta.description,
    alternates: { languages: { en: "/en", hi: "/hi", "x-default": "/en" } },
    openGraph: { title: d.meta.title, description: d.meta.description, locale: lang === "hi" ? "hi_IN" : "en_IN" },
  };
}

export const viewport: Viewport = { themeColor: "#4bd34f" };

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <html lang={lang} className={`${poppins.variable} ${archivo.variable} ${deva.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
