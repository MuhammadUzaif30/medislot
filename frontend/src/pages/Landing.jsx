import { CtaPanel } from '../components/landing/CtaPanel.jsx';
import { Hero } from '../components/landing/Hero.jsx';
import { HowItWorks } from '../components/landing/HowItWorks.jsx';
import { Specialities } from '../components/landing/Specialities.jsx';
import { Stats } from '../components/landing/Stats.jsx';
import { Testimonials } from '../components/landing/Testimonials.jsx';
import { TopDoctors } from '../components/landing/TopDoctors.jsx';

export function Landing() {
  return (
    <>
      <Hero />
      <Specialities />
      <TopDoctors />
      <HowItWorks />
      <Stats />
      <Testimonials />
      <CtaPanel />
    </>
  );
}
