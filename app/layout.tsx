import type { Metadata } from "next";
import { Quantico, Outfit, Bruno_Ace_SC, Electrolize, Play } from "next/font/google";
import "./globals.css";
import ConditionalLayout from "./components/ConditionalLayout";
import StructuredData from "./components/StructuredData";

const quantico = Quantico({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-quantico" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const brunoAceSC = Bruno_Ace_SC({ subsets: ["latin"], weight: "400", variable: "--font-bruno" });
const electrolize = Electrolize({ subsets: ["latin"], weight: "400", variable: "--font-electrolize" });
const play = Play({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-play" });

export const viewport = {
  themeColor: "#FAFAFA",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "VEXA TECH | AI, SaaS, Software Development & Digital Growth Agency",
  description: "VEXA TECH is a premium AI and digital engineering company helping startups and businesses scale through AI solutions, SaaS products, enterprise web development, UI/UX design, branding, automation, SEO, and digital marketing.",
  metadataBase: new URL("https://www.vexatech.in"),
  manifest: "/manifest.json",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/icon.png",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    title: "VEXA TECH",
    statusBarStyle: "default",
  },
  other: {
    "msapplication-TileColor": "#FAFAFA",
  },
  openGraph: {
    title: "VEXA TECH | AI, SaaS, Software Development & Digital Growth Agency",
    description: "VEXA TECH is a premium AI and digital engineering company helping startups and businesses scale through AI solutions, SaaS products, enterprise web development, UI/UX design, branding, automation, SEO, and digital marketing.",
    url: "https://www.vexatech.in",
    siteName: "VEXA TECH",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "VEXA TECH - Premium AI & Software Development Agency",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VEXA TECH | AI, SaaS, Software Development & Digital Growth Agency",
    description: "VEXA TECH is a premium AI and digital engineering company helping startups and businesses scale through AI solutions, SaaS products, enterprise web development, UI/UX design, branding, automation, SEO, and digital marketing.",
    images: ["/og-image.png"],
    creator: "@vexatech",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${outfit.className} ${quantico.variable} ${outfit.variable} ${brunoAceSC.variable} ${electrolize.variable} ${play.variable} bg-bg-base text-text-primary antialiased selection:bg-brand-accent/10 selection:text-brand-accent`}>
        <StructuredData />
        <ConditionalLayout>
          {children}
        </ConditionalLayout>
      </body>
    </html>
  );
}
