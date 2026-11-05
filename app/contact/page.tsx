import Contact from "../components/Contact";
import PageTransition from "../components/PageTransition";
import ScrollToTop from "../components/ScrollToTop";

export const metadata = {
  title: "Contact VEXA TECH | Hire AI & Software Developers",
  description: "Get in touch with us to start your next premium digital project. Partner with VEXA TECH for AI, web, SaaS, UI/UX, and marketing solutions.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact VEXA TECH | Hire AI & Software Developers",
    description: "Get in touch with us to start your next premium digital project. Partner with VEXA TECH for AI, web, SaaS, UI/UX, and marketing solutions.",
    url: "https://www.vexatech.in/contact",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact VEXA TECH | Hire AI & Software Developers",
    description: "Get in touch with us to start your next premium digital project. Partner with VEXA TECH for AI, web, SaaS, UI/UX, and marketing solutions.",
    images: ["/og-image.png"],
  },
};

export default function ContactPage() {
  return (
    <PageTransition>
      <main className="min-h-screen bg-bg-base text-text-primary pt-20">
        <Contact />
        <ScrollToTop />
      </main>
    </PageTransition>
  );
}
