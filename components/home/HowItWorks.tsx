"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const STEPS = [
  {
    num: "01",
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
      </svg>
    ),
    title: "Discover Local Talent",
    desc: "Browse menus from home chefs in your neighbourhood. Filter by cuisine, diet, or distance.",
  },
  {
    num: "02",
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
      </svg>
    ),
    title: "Order with Ease",
    desc: "Choose your dishes and delivery address. Everything is prepared fresh in a real home kitchen.",
  },
  {
    num: "03",
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    ),
    title: "Enjoy Authentic Food",
    desc: "Get hot, home-cooked food delivered to your door — the warmth and flavour only home cooking can provide.",
  },
];

export function HowItWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="bg-surface py-24 px-4 sm:px-6 lg:px-8">
      {/* Subtle dot-grid pattern */}
      <div
        className="absolute left-0 right-0 h-full opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, #89d0ed 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />

      <div className="max-w-6xl mx-auto relative">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
          ref={ref}
        >
          <p className="text-primary text-xs font-label font-semibold tracking-widest uppercase mb-3">
            Simple as 1–2–3
          </p>
          <h2 className="font-headline text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight">
            How Garma Gharam works
          </h2>
        </motion.div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.15 }}
              className="relative bg-surface-container-low rounded-[2rem] p-8 border border-outline-variant/10 overflow-hidden group hover:border-outline-variant/25 transition-all duration-300"
            >
              {/* Ghost number */}
              <span className="absolute -right-2 -bottom-4 text-9xl font-black text-primary/[0.06] select-none leading-none pointer-events-none font-headline">
                {step.num}
              </span>

              {/* Icon */}
              <div className="w-12 h-12 rounded-xl bg-secondary-container/30 border border-secondary-container/20 flex items-center justify-center text-secondary mb-6 group-hover:bg-secondary-container/40 transition-colors">
                {step.icon}
              </div>

              <h3 className="font-headline text-xl font-bold text-on-surface mb-3">{step.title}</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
