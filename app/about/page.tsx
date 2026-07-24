import About from "../components/About";
import PageTransition from "../components/PageTransition";
import ScrollToTop from "../components/ScrollToTop";

export const metadata = {
  title: "About VEXA TECH | Premium AI & Software Engineering",
  description: "Discover our mission, engineering philosophy, and the elite team behind VEXA TECH. We build state-of-the-art AI solutions and premium web applications.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About VEXA TECH | Premium AI & Software Engineering",
    description: "Discover our mission, engineering philosophy, and the elite team behind VEXA TECH. We build state-of-the-art AI solutions and premium web applications.",
    url: "https://www.vexatech.in/about",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About VEXA TECH | Premium AI & Software Engineering",
    description: "Discover our mission, engineering philosophy, and the elite team behind VEXA TECH. We build state-of-the-art AI solutions and premium web applications.",
    images: ["/og-image.png"],
  },
};

export default function AboutPage() {
  return (
    <PageTransition>
      <main className="min-h-screen bg-bg-base text-text-primary pt-20">
        <About />
        <ScrollToTop />
      </main>
    </PageTransition>
  );
}
