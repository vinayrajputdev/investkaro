import { notFound } from "next/navigation";
import { getDict, hasLocale } from "@/i18n";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import FundHouses from "@/components/FundHouses";
import WhyFunds from "@/components/WhyFunds";
import ServicesBento from "@/components/ServicesBento";
import CalcHub from "@/components/CalcHub";
import Workflow from "@/components/Workflow";
import Testimonials from "@/components/Testimonials";
import LearnCards from "@/components/LearnCards";
import CtaEnquiry from "@/components/CtaEnquiry";
import SocialFeed from "@/components/SocialFeed";
import TechPartners from "@/components/TechPartners";
import FounderTeaser from "@/components/FounderTeaser";
import Footer from "@/components/Footer";
import Floaters from "@/components/Floaters";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = getDict(lang);

  return (
    <>
      <Header lang={lang} t={d.nav} />
      <main>
        <Hero lang={lang} t={d.hero} units={d.units} />
        <FundHouses t={d.funds} />
        <WhyFunds t={d.why} units={d.units} />
        <CalcHub lang={lang} />
        <ServicesBento lang={lang} t={d.services} units={d.units} />
        <Workflow lang={lang} t={d.how} talk={d.nav.talk} />
        <FounderTeaser lang={lang} />
        <LearnCards lang={lang} t={d.learn} />
        <SocialFeed lang={lang} />
        <Testimonials t={d.voices} />
        <TechPartners lang={lang} />
        <CtaEnquiry lang={lang} t={d.cta} />
      </main>
      <Footer lang={lang} t={d.footer} nav={d.nav} />
      <Floaters lang={lang} wa={d.wa} cookie={d.cookie} />
    </>
  );
}
