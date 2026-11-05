import Team from "../components/Team";
import PageTransition from "../components/PageTransition";
import ScrollToTop from "../components/ScrollToTop";

export const metadata = {
  title: "Meet the Team | VEXA TECH Elite Engineers & Designers",
  description: "Meet the engineers, designers, and AI specialists behind VEXA TECH. We build world-class digital systems and software architectures.",
  alternates: {
    canonical: "/team",
  },
  openGraph: {
    title: "Meet the Team | VEXA TECH Elite Engineers & Designers",
    description: "Meet the engineers, designers, and AI specialists behind VEXA TECH. We build world-class digital systems and software architectures.",
    url: "https://www.vexatech.in/team",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Meet the Team | VEXA TECH Elite Engineers & Designers",
    description: "Meet the engineers, designers, and AI specialists behind VEXA TECH. We build world-class digital systems and software architectures.",
    images: ["/og-image.png"],
  },
};

export default function TeamPage() {
  return (
    <PageTransition>
      <main className="min-h-screen bg-bg-base text-text-primary pt-20">
        <Team />
        <ScrollToTop />
      </main>
    </PageTransition>
  );
}
