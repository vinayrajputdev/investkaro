import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import CalcShell from "@/components/calc/CalcShell";
import Planner from "@/components/calc/Planner";

const PATH = "/calculators/mutual-fund-planner";

export async function generateMetadata({ params }: PageProps<"/[lang]/calculators/mutual-fund-planner">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = calcPagesText[lang].planner;
  return {
    title: `${t.title} | InvestKaro`,
    description: t.meta,
    alternates: { languages: { en: `/en${PATH}`, hi: `/hi${PATH}`, "x-default": `/en${PATH}` } },
  };
}

export default async function PlannerPage({ params }: PageProps<"/[lang]/calculators/mutual-fund-planner">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <CalcShell lang={lang} which="planner" page="form">
      <Planner lang={lang} page="form" />
    </CalcShell>
  );
}
