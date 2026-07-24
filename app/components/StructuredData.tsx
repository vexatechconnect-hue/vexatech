import React from "react";

export default function StructuredData() {
  const websiteUrl = "https://www.vexatech.in";
  const logoUrl = "https://www.vexatech.in/icon-512.png";
  const ogImageUrl = "https://www.vexatech.in/og-image.png";
  const email = "contact@vexatech.in";
  
  // 1. Organization Schema
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${websiteUrl}/#organization`,
    "name": "VEXA TECH",
    "url": websiteUrl,
    "logo": logoUrl,
    "image": ogImageUrl,
    "description": "VEXA TECH helps businesses grow with AI solutions, premium website development, UI/UX design, branding, SEO, digital marketing, SaaS development, and business automation.",
    "email": email,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Madurai",
      "addressRegion": "Tamil Nadu",
      "addressCountry": "IN"
    },
    "sameAs": [
      "https://www.linkedin.com/company/vexatech",
      "https://github.com/vexatech",
      "https://www.instagram.com/vexatech.in"
    ],
    "founder": {
      "@type": "Person",
      "name": "VEXA TECH CEO",
      "jobTitle": "CEO",
      "worksFor": {
        "@type": "Organization",
        "name": "VEXA TECH"
      }
    }
  };

  // 2. WebSite Schema
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${websiteUrl}/#website`,
    "name": "VEXA TECH",
    "url": websiteUrl,
    "description": "Premium AI & Software Development Company",
    "publisher": {
      "@id": `${websiteUrl}/#organization`
    },
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${websiteUrl}/search?q={search_term_string}`
      },
      "query-input": "required name=search_term_string"
    }
  };

  // 3. LocalBusiness Schema
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${websiteUrl}/#localbusiness`,
    "name": "VEXA TECH",
    "image": ogImageUrl,
    "url": websiteUrl,
    "telephone": "+91-XXXXXXXXXX",
    "email": email,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Madurai",
      "addressRegion": "Tamil Nadu",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "9.9252",
      "longitude": "78.1198"
    },
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
      ],
      "opens": "09:00",
      "closes": "18:00"
    },
    "priceRange": "$$"
  };

  // 4. Services Schema
  const servicesSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "VEXA TECH Core Services",
    "description": "A list of digital engineering and AI solutions offered by VEXA TECH.",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "item": {
          "@type": "Service",
          "name": "AI Development & Integration",
          "description": "Bespoke AI solutions, LLM integrations, conversational agents, machine learning pipelines, and automation layers."
        }
      },
      {
        "@type": "ListItem",
        "position": 2,
        "item": {
          "@type": "Service",
          "name": "Premium Web Development",
          "description": "High-performance enterprise website development utilizing Next.js, React, TypeScript, and modern frameworks."
        }
      },
      {
        "@type": "ListItem",
        "position": 3,
        "item": {
          "@type": "Service",
          "name": "SaaS Platform Development",
          "description": "End-to-end multi-tenant software-as-a-service application development, database modeling, and billing integrations."
        }
      },
      {
        "@type": "ListItem",
        "position": 4,
        "item": {
          "@type": "Service",
          "name": "UI/UX Design & Branding",
          "description": "Sleek, human-centered UI/UX designs, brand identity systems, and conversion-optimized user flows."
        }
      },
      {
        "@type": "ListItem",
        "position": 5,
        "item": {
          "@type": "Service",
          "name": "Technical SEO & AEO Optimization",
          "description": "Advanced technical SEO and Answer Engine Optimization targeting AI systems like ChatGPT, Gemini, and Claude."
        }
      }
    ]
  };

  // 5. FAQPage Schema
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is VEXA TECH?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "VEXA TECH is a premium AI, software development, and digital solutions company. We engineer custom web platforms, scalable SaaS products, business automation, UI/UX designs, and growth-driven SEO and marketing strategies for modern startups and enterprises looking to scale with confidence."
        }
      },
      {
        "@type": "Question",
        "name": "What services does VEXA TECH provide?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We offer a full suite of digital engineering services including custom AI development & integrations, enterprise web development (Next.js, React, Node), premium UI/UX design, branding, technical SEO & Answer Engine Optimization (AEO), digital marketing, SaaS product development, and workflow automation."
        }
      },
      {
        "@type": "Question",
        "name": "Why choose VEXA TECH?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We prioritize technical excellence, performance, and transparency. Unlike generic agencies, we don't use templates or build standard MVPs. We create state-of-the-art, high-performance systems with clear business-focused architectures that ensure fast loading speeds, robust security, and future-proof scaling."
        }
      },
      {
        "@type": "Question",
        "name": "What AI services do you offer?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We build bespoke AI solutions, including custom LLM integrations, conversational AI agents, predictive analytics models, machine learning data pipelines, and automated intelligence layers that streamline business operations and enhance customer experiences."
        }
      },
      {
        "@type": "Question",
        "name": "Do you build SaaS platforms?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, we specialize in architecting multi-tenant SaaS products from the ground up. This includes secure user authentication, subscription and payment gateway integrations (Stripe, PayPal), robust database modeling, and highly scalable cloud deployments."
        }
      },
      {
        "@type": "Question",
        "name": "Do you provide SEO?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, we implement next-generation technical SEO and Answer Engine Optimization (AEO). We optimize core web vitals, metadata architectures, structured schema markups, and topical authority matrices to ensure high visibility across both Google and AI search systems like ChatGPT, Gemini, Claude, and Perplexity."
        }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
