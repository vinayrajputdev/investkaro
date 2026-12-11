import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import CalcShell from "@/components/calc/CalcShell";
import GoalPlanner from "@/components/calc/GoalPlanner";

const PATH = "/calculators/goal-planner";

export async function generateMetadata({ params }: PageProps<"/[lang]/calculators/goal-planner">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = calcPagesText[lang].goal;
  return {
    title: `${t.title} | InvestKaro`,
    description: t.meta,
    alternates: { languages: { en: `/en${PATH}`, hi: `/hi${PATH}`, "x-default": `/en${PATH}` } },
  };
}

export default async function GoalPage({ params }: PageProps<"/[lang]/calculators/goal-planner">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <CalcShell lang={lang} which="goal" page="form">
      <GoalPlanner lang={lang} page="form" />
    </CalcShell>
  );
}
