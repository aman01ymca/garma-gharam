"use client";

import { useRef, useEffect } from "react";
import { useInView, useMotionValue, useSpring, motion } from "framer-motion";

function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { duration: 1800, bounce: 0 });

  useEffect(() => {
    if (isInView) motionVal.set(target);
  }, [isInView, motionVal, target]);

  useEffect(() => {
    return spring.on("change", (v) => {
      if (ref.current) ref.current.textContent = Math.floor(v) + suffix;
    });
  }, [spring, suffix]);

  return <span ref={ref}>0{suffix}</span>;
}

const STATS = [
  { label: "Dishes listed daily",  target: 500, suffix: "+" },
  { label: "Home chefs onboard",   target: 100, suffix: "+" },
  { label: "Average rating",       target: 4,   suffix: ".8 ★" },
];

export function StatsStrip() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section
      className="bg-surface-container border-y border-outline-variant/10 py-16 px-4"
      ref={ref}
    >
      <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center">
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: i * 0.12 }}
          >
            <div className="font-headline text-4xl md:text-5xl font-black text-primary tabular-nums">
              {isInView && <Counter target={stat.target} suffix={stat.suffix} />}
            </div>
            <p className="text-xs text-on-surface-variant/60 mt-2 font-label font-bold tracking-widest uppercase">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
