import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import CalcShell from "@/components/calc/CalcShell";
import InflationCalc from "@/components/calc/InflationCalc";

const PATH = "/calculators/inflation-calculator";

export async function generateMetadata({ params }: PageProps<"/[lang]/calculators/inflation-calculator">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = calcPagesText[lang].inflation;
  return {
    title: `${t.title} | InvestKaro`,
    description: t.meta,
    alternates: { languages: { en: `/en${PATH}`, hi: `/hi${PATH}`, "x-default": `/en${PATH}` } },
  };
}

export default async function InflationPage({ params }: PageProps<"/[lang]/calculators/inflation-calculator">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <CalcShell lang={lang} which="inflation" page="form">
      <InflationCalc lang={lang} page="form" />
    </CalcShell>
  );
}
