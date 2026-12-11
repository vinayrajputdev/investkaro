import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n";
import { calcPagesText } from "@/i18n/calc-pages";
import CalcShell from "@/components/calc/CalcShell";
import FixedCompare from "@/components/calc/FixedCompare";

const PATH = "/calculators/mf-vs-fd-rd-ppf/results";

export async function generateMetadata({ params }: PageProps<"/[lang]/calculators/mf-vs-fd-rd-ppf/results">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = calcPagesText[lang].fixed;
  return {
    title: `${t.title}: results | InvestKaro`,
    robots: { index: false },
    description: t.meta,
    alternates: { languages: { en: `/en${PATH}`, hi: `/hi${PATH}`, "x-default": `/en${PATH}` } },
  };
}

export default async function FixedResultsPage({ params }: PageProps<"/[lang]/calculators/mf-vs-fd-rd-ppf/results">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <CalcShell lang={lang} which="fixed" page="results">
      <FixedCompare lang={lang} page="results" />
    </CalcShell>
  );
}
