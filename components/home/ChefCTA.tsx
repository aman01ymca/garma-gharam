"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";

export function ChefCTA() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section className="relative bg-secondary-container overflow-hidden py-28 px-4 sm:px-6 lg:px-8">
      {/* Dot grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: `radial-gradient(circle, #82db6f 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />

      {/* Glow accents */}
      <div className="absolute -right-20 top-0 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -left-20 -bottom-20 w-96 h-96 rounded-full bg-on-surface/5 blur-3xl" />

      <div className="relative max-w-3xl mx-auto text-center" ref={ref}>
        {/* Floating badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 bg-surface-container/20 backdrop-blur-sm border border-outline-variant/30 rounded-full px-4 py-1.5 mb-8 animate-float"
        >
          <span className="text-sm">👨‍🍳</span>
          <span className="text-xs font-label font-semibold text-on-surface/80">100+ home chefs already earning</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-headline text-3xl md:text-5xl font-extrabold text-on-surface mb-5 leading-tight tracking-tight"
        >
          Are you a home cook?
          <br />
          <span className="text-primary">Start earning today.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-on-surface-variant text-base md:text-lg max-w-xl mx-auto mb-10 leading-relaxed"
        >
          List your dishes, set your availability, and get orders directly from your neighbourhood.
          No restaurant licence needed.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link
            href="/browse"
            className="px-8 py-3.5 bg-gradient-to-br from-primary to-primary-container text-on-primary font-bold rounded-xl hover:opacity-90 transition-all hover:shadow-[0_0_24px_rgba(137,208,237,0.35)] text-sm shadow-lg"
          >
            Browse Dishes
          </Link>
          <Link
            href="/register"
            className="px-8 py-3.5 glass-dark text-sky-200 font-bold rounded-xl hover:bg-surface-bright/40 transition-all text-sm border border-outline-variant/30"
          >
            Become a Chef →
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
