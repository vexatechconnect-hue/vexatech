"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "What is VEXA TECH?",
    answer: "VEXA TECH is a premium AI, software development, and digital solutions company. We engineer custom web platforms, scalable SaaS products, business automation, UI/UX designs, and growth-driven SEO and marketing strategies for modern startups and enterprises looking to scale with confidence."
  },
  {
    question: "What services does VEXA TECH provide?",
    answer: "We offer a full suite of digital engineering services including custom AI development & integrations, enterprise web development (Next.js, React, Node), premium UI/UX design, branding, technical SEO & Answer Engine Optimization (AEO), digital marketing, SaaS product development, and workflow automation."
  },
  {
    question: "Why choose VEXA TECH?",
    answer: "We prioritize technical excellence, performance, and transparency. Unlike generic agencies, we don't use templates or build standard MVPs. We create state-of-the-art, high-performance systems with clear business-focused architectures that ensure fast loading speeds, robust security, and future-proof scaling."
  },
  {
    question: "What AI services do you offer?",
    answer: "We build bespoke AI solutions, including custom LLM integrations, conversational AI agents, predictive analytics models, machine learning data pipelines, and automated intelligence layers that streamline business operations and enhance customer experiences."
  },
  {
    question: "Do you build SaaS platforms?",
    answer: "Yes, we specialize in architecting multi-tenant SaaS products from the ground up. This includes secure user authentication, subscription and payment gateway integrations (Stripe, PayPal), robust database modeling, and highly scalable cloud deployments."
  },
  {
    question: "Do you provide SEO?",
    answer: "Yes, we implement next-generation technical SEO and Answer Engine Optimization (AEO). We optimize core web vitals, metadata architectures, structured schema markups, and topical authority matrices to ensure high visibility across both Google and AI search systems like ChatGPT, Gemini, Claude, and Perplexity."
  },
  {
    question: "How long does development take?",
    answer: "Timeline varies based on scope. A premium marketing site or branding project typically takes 4–6 weeks, while a complex SaaS platform, custom database application, or AI integration runs between 8–16 weeks. We work in sprints with continuous staging access and transparent weekly updates."
  },
  {
    question: "How much does a website cost?",
    answer: "Our projects are custom-tailored to your exact business specifications. A bespoke, high-performance enterprise landing page or corporate website starts around $5,000, while custom SaaS platforms, complex web applications, or AI integrations range depending on complexity and required features."
  }
];

export default function FAQ() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-100px" });

  const toggleFAQ = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section id="faq" className="relative py-32 md:py-40 bg-bg-base text-text-primary border-t border-border-subtle overflow-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-250 h-175 bg-brand-accent/3 rounded-full blur-[160px] pointer-events-none" />

      <div ref={containerRef} className="max-w-4xl mx-auto px-6 md:px-8 relative z-10">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <div className="system-tag mb-8 mx-auto w-fit bg-white/50 backdrop-blur shadow-sm">
            <span className="status-dot" />
            SYS // KNOWLEDGEBASE
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-text-primary leading-tight tracking-tight mb-8">
            Frequently Asked <span className="text-gradient-blue">Questions</span>
          </h2>
          <p className="text-text-muted text-lg md:text-xl font-normal leading-relaxed max-w-2xl mx-auto">
            Find answers to common questions about our services, methodologies, and technical capabilities.
          </p>
        </motion.div>

        {/* Accordion List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = activeIndex === index;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="glass-card overflow-hidden bg-white border border-border-subtle rounded-2xl hover:border-brand-accent/20 transition-all duration-300"
              >
                <button
                  type="button"
                  onClick={() => toggleFAQ(index)}
                  className="w-full flex items-center justify-between p-6 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/20"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  id={`faq-question-${index}`}
                >
                  <span className="font-bold text-base md:text-lg text-text-primary flex items-center gap-3">
                    <HelpCircle size={18} className="text-brand-accent shrink-0" />
                    {faq.question}
                  </span>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="text-text-muted shrink-0 ml-4"
                  >
                    <ChevronDown size={20} />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-answer-${index}`}
                      role="region"
                      aria-labelledby={`faq-question-${index}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-6 pt-0 text-text-muted text-sm md:text-base font-normal leading-relaxed border-t border-border-subtle/50 bg-bg-light/20">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
