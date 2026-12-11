import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import CalcShell from "@/components/calc/CalcShell";
import Planner from "@/components/calc/Planner";

const PATH = "/calculators/mutual-fund-planner/results";

export async function generateMetadata({ params }: PageProps<"/[lang]/calculators/mutual-fund-planner/results">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = calcPagesText[lang].planner;
  return {
    title: `${t.title}: results | InvestKaro`,
    robots: { index: false },
    description: t.meta,
    alternates: { languages: { en: `/en${PATH}`, hi: `/hi${PATH}`, "x-default": `/en${PATH}` } },
  };
}

export default async function PlannerResultsPage({ params }: PageProps<"/[lang]/calculators/mutual-fund-planner/results">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <CalcShell lang={lang} which="planner" page="results">
      <Planner lang={lang} page="results" />
    </CalcShell>
  );
}
