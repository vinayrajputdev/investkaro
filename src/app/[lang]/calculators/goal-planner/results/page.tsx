import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import CalcShell from "@/components/calc/CalcShell";
import GoalPlanner from "@/components/calc/GoalPlanner";

const PATH = "/calculators/goal-planner/results";

export async function generateMetadata({ params }: PageProps<"/[lang]/calculators/goal-planner/results">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = calcPagesText[lang].goal;
  return {
    title: `${t.title}: results | InvestKaro`,
    robots: { index: false },
    description: t.meta,
    alternates: { languages: { en: `/en${PATH}`, hi: `/hi${PATH}`, "x-default": `/en${PATH}` } },
  };
}

export default async function GoalResultsPage({ params }: PageProps<"/[lang]/calculators/goal-planner/results">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <CalcShell lang={lang} which="goal" page="results">
      <GoalPlanner lang={lang} page="results" />
    </CalcShell>
  );
}
