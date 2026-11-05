import TrustedClients from "../components/TrustedClients";
import Services from "../components/Services";
import Process from "../components/Process";
import WhyChooseUs from "../components/WhyChooseUs";
import PageTransition from "../components/PageTransition";
import ScrollToTop from "../components/ScrollToTop";

export const metadata = {
  title: "AI, Software & Web Development Services | VEXA TECH",
  description: "Explore our premium digital solutions: custom AI development, Next.js web applications, SaaS platform development, branding, UI/UX design, and growth SEO.",
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: "AI, Software & Web Development Services | VEXA TECH",
    description: "Explore our premium digital solutions: custom AI development, Next.js web applications, SaaS platform development, branding, UI/UX design, and growth SEO.",
    url: "https://www.vexatech.in/services",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI, Software & Web Development Services | VEXA TECH",
    description: "Explore our premium digital solutions: custom AI development, Next.js web applications, SaaS platform development, branding, UI/UX design, and growth SEO.",
    images: ["/og-image.png"],
  },
};

export default function ServicesPage() {
  return (
    <PageTransition>
      <main className="min-h-screen bg-bg-base text-text-primary pt-20">
        <TrustedClients />
        <Services />
        <Process />
        <WhyChooseUs />
        <ScrollToTop />
      </main>
    </PageTransition>
  );
}
