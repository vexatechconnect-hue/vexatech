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
    answer: "VEXA TECH is a premium AI, SaaS, software development, and digital growth agency helping startups and businesses scale through custom digital solutions."
  },
  {
    question: "What services does VEXA TECH provide?",
    answer: "We provide custom AI solutions, SaaS products, enterprise web development, UI/UX design, branding, business automation, technical SEO, and data-driven digital marketing."
  },
  {
    question: "Does VEXA TECH build AI products?",
    answer: "Yes, VEXA TECH builds custom AI products including custom LLM integrations, conversational AI agents, predictive analytics models, and automated intelligence layers."
  },
  {
    question: "Does VEXA TECH offer SaaS development?",
    answer: "Yes, VEXA TECH offers comprehensive SaaS development, including secure multi-tenant architectures, cloud scaling, database modeling, and billing integrations like Stripe."
  },
  {
    question: "Where is VEXA TECH located?",
    answer: "VEXA TECH is based in Madurai, Tamil Nadu, India, serving clients globally with premium remote software engineering and consulting."
  },
  {
    question: "How can businesses contact VEXA TECH?",
    answer: "Businesses can contact us by emailing contact@vexatech.in or through our website contact form at https://www.vexatech.in/contact."
  },
  {
    question: "Does VEXA TECH provide UI/UX Design?",
    answer: "Yes, VEXA TECH provides strategic, conversion-oriented UI/UX design and corporate branding services that captivate and convert users."
  },
  {
    question: "Does VEXA TECH provide SEO?",
    answer: "Yes, VEXA TECH provides advanced technical SEO and AEO (Answer Engine Optimization) designed to rank businesses highly on Google and search bots like ChatGPT and Gemini."
  },
  {
    question: "Does VEXA TECH build custom software?",
    answer: "Yes, VEXA TECH engineers scalable custom software platforms, internal tools, and business automation pipelines matching exact technical specifications."
  },
  {
    question: "Does VEXA TECH offer digital marketing?",
    answer: "Yes, VEXA TECH offers digital growth strategies, performance marketing, search engine optimization, and brand narrative design to help businesses grow faster."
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
