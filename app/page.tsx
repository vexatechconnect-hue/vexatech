import Hero from "./components/Hero";
import AboutPreview from "./components/AboutPreview";
import RecentProjects from "./components/RecentProjects";
import TeamPreview from "./components/TeamPreview";
import HiringBanner from "./components/HiringBanner";
import FAQ from "./components/FAQ";
import CTASection from "./components/CTASection";
import ScrollToTop from "./components/ScrollToTop";
import PageTransition from "./components/PageTransition";

export default function Home() {
  return (
    <PageTransition>
      <main className="min-h-screen bg-bg-base text-text-primary selection:bg-brand-accent/10 selection:text-brand-accent relative">
        <Hero />
        <AboutPreview />
        <RecentProjects />
        <TeamPreview />
        <HiringBanner />
        <FAQ />
        <CTASection />
        <ScrollToTop />
      </main>
    </PageTransition>
  );
}
