import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import CalcShell from "@/components/calc/CalcShell";
import InflationCalc from "@/components/calc/InflationCalc";

const PATH = "/calculators/inflation-calculator/results";

export async function generateMetadata({ params }: PageProps<"/[lang]/calculators/inflation-calculator/results">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = calcPagesText[lang].inflation;
  return {
    title: `${t.title}: results | InvestKaro`,
    robots: { index: false },
    description: t.meta,
    alternates: { languages: { en: `/en${PATH}`, hi: `/hi${PATH}`, "x-default": `/en${PATH}` } },
  };
}

export default async function InflationResultsPage({ params }: PageProps<"/[lang]/calculators/inflation-calculator/results">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <CalcShell lang={lang} which="inflation" page="results">
      <InflationCalc lang={lang} page="results" />
    </CalcShell>
  );
}
