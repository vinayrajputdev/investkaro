import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import CalcShell from "@/components/calc/CalcShell";
import PolicyCompare from "@/components/calc/PolicyCompare";

const PATH = "/calculators/mf-vs-traditional/results";

export async function generateMetadata({ params }: PageProps<"/[lang]/calculators/mf-vs-traditional/results">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = calcPagesText[lang].compare;
  return {
    title: `${t.title}: results | InvestKaro`,
    robots: { index: false },
    description: t.meta,
    alternates: { languages: { en: `/en${PATH}`, hi: `/hi${PATH}`, "x-default": `/en${PATH}` } },
  };
}

export default async function CompareResultsPage({ params }: PageProps<"/[lang]/calculators/mf-vs-traditional/results">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <CalcShell lang={lang} which="compare" page="results">
      <PolicyCompare lang={lang} page="results" />
    </CalcShell>
  );
}
