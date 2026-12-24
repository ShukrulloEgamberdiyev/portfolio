import { Hero } from '../components/Hero';
import { Services } from '../components/Services';
import { Proof } from '../components/Proof';
import { SelectedWork } from '../components/SelectedWork';
import { Problem } from '../components/Problem';
import { GrowthSystem } from '../components/GrowthSystem';
import { Faq } from '../components/Faq';
import { Insights } from '../components/Insights';
import { FinalCTA } from '../components/FinalCTA';

/** Offer → proof → how it works → objections → action. The form itself lives on /apply. */
export default function Home() {
  return (
    <>
      <Hero />
      <Services />
      <Proof />
      <SelectedWork />
      <Problem />
      <GrowthSystem />
      <Faq />
      <Insights />
      <FinalCTA />
    </>
  );
}
