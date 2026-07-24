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
          "text": "VEXA TECH is a premium AI, SaaS, software development, and digital growth agency helping startups and businesses scale through custom digital solutions."
        }
      },
      {
        "@type": "Question",
        "name": "What services does VEXA TECH provide?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We provide custom AI solutions, SaaS products, enterprise web development, UI/UX design, branding, business automation, technical SEO, and data-driven digital marketing."
        }
      },
      {
        "@type": "Question",
        "name": "Does VEXA TECH build AI products?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, VEXA TECH builds custom AI products including custom LLM integrations, conversational AI agents, predictive analytics models, and automated intelligence layers."
        }
      },
      {
        "@type": "Question",
        "name": "Does VEXA TECH offer SaaS development?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, VEXA TECH offers comprehensive SaaS development, including secure multi-tenant architectures, cloud scaling, database modeling, and billing integrations like Stripe."
        }
      },
      {
        "@type": "Question",
        "name": "Where is VEXA TECH located?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "VEXA TECH is based in Madurai, Tamil Nadu, India, serving clients globally with premium remote software engineering and consulting."
        }
      },
      {
        "@type": "Question",
        "name": "How can businesses contact VEXA TECH?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Businesses can contact us by emailing contact@vexatech.in or through our website contact form at https://www.vexatech.in/contact."
        }
      },
      {
        "@type": "Question",
        "name": "Does VEXA TECH provide UI/UX Design?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, VEXA TECH provides strategic, conversion-oriented UI/UX design and corporate branding services that captivate and convert users."
        }
      },
      {
        "@type": "Question",
        "name": "Does VEXA TECH provide SEO?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, VEXA TECH provides advanced technical SEO and AEO (Answer Engine Optimization) designed to rank businesses highly on Google and search bots like ChatGPT and Gemini."
        }
      },
      {
        "@type": "Question",
        "name": "Does VEXA TECH build custom software?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, VEXA TECH engineers scalable custom software platforms, internal tools, and business automation pipelines matching exact technical specifications."
        }
      },
      {
        "@type": "Question",
        "name": "Does VEXA TECH offer digital marketing?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, VEXA TECH offers digital growth strategies, performance marketing, search engine optimization, and brand narrative design to help businesses grow faster."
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
