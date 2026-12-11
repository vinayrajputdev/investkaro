import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import CalcShell from "@/components/calc/CalcShell";
import PolicyCompare from "@/components/calc/PolicyCompare";

const PATH = "/calculators/mf-vs-traditional";

export async function generateMetadata({ params }: PageProps<"/[lang]/calculators/mf-vs-traditional">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = calcPagesText[lang].compare;
  return {
    title: `${t.title} | InvestKaro`,
    description: t.meta,
    alternates: { languages: { en: `/en${PATH}`, hi: `/hi${PATH}`, "x-default": `/en${PATH}` } },
  };
}

export default async function ComparePage({ params }: PageProps<"/[lang]/calculators/mf-vs-traditional">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <CalcShell lang={lang} which="compare" page="form">
      <PolicyCompare lang={lang} page="form" />
    </CalcShell>
  );
}
