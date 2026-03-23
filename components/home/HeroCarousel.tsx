"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

const SLIDES = [
  {
    url: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=1600&q=80",
    heading: "Home-cooked meals\nfrom local chefs.",
    sub: "Order fresh meals made in real kitchens near you — delivered to your door.",
  },
  {
    url: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=1600&q=80",
    heading: "Authentic flavours\nyou can't find elsewhere.",
    sub: "Discover dishes from passionate home chefs across your city.",
  },
  {
    url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1600&q=80",
    heading: "गरमा घरम —\nगर्म और घर से.",
    sub: "Hot, fresh, and served straight from the kitchen.",
  },
  {
    url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&q=80",
    heading: "Your neighbourhood chef\nis ready.",
    sub: "Browse today's fresh dishes and place your order in seconds.",
  },
];

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 4500, stopOnInteraction: false }),
  ]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setActiveIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    return () => { emblaApi.off("select", onSelect); };
  }, [emblaApi, onSelect]);

  const scrollTo = useCallback(
    (index: number) => emblaApi?.scrollTo(index),
    [emblaApi]
  );

  return (
    <div className="relative min-h-screen overflow-hidden" ref={emblaRef}>
      {/* Slides */}
      <div className="flex h-full" style={{ minHeight: "100svh" }}>
        {SLIDES.map((slide, i) => (
          <div
            key={i}
            className="relative flex-[0_0_100%] min-h-screen overflow-hidden"
            style={{ minHeight: "100svh" }}
          >
            {/* Ken-burns image */}
            <div className="absolute inset-0">
              <Image
                src={slide.url}
                alt={slide.heading}
                fill
                className="object-cover ken-burns-img"
                priority={i === 0}
                sizes="100vw"
              />
            </div>
            {/* Stitch gradient overlay — deep forest fade */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#041704] via-[#041704]/60 to-transparent" />
            {/* Subtle top gradient for readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#041704]/40 via-transparent to-transparent" />
          </div>
        ))}
      </div>

      {/* Text overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-10 pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="max-w-3xl pointer-events-auto"
          >
            {/* Overline */}
            <motion.p
              className="text-primary text-xs md:text-sm font-label font-semibold tracking-widest uppercase mb-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              🍛 Home chefs. Fresh daily. Real food.
            </motion.p>

            {/* Main heading — Epilogue font */}
            <h1 className="font-headline text-4xl md:text-6xl lg:text-7xl font-extrabold text-on-surface leading-tight whitespace-pre-line mb-6 tracking-tighter drop-shadow-lg">
              {SLIDES[activeIndex].heading.split("\\n").join("\n").includes("\n")
                ? SLIDES[activeIndex].heading
                : SLIDES[activeIndex].heading}
              {/* Gradient accent on last word */}
            </h1>

            {/* Subtext */}
            <p className="text-base md:text-xl text-on-surface-variant max-w-xl mx-auto mb-10 leading-relaxed">
              {SLIDES[activeIndex].sub}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/browse"
                className="px-8 py-4 bg-gradient-to-br from-primary to-primary-container text-on-primary font-bold rounded-xl hover:opacity-90 transition-all hover:shadow-[0_0_32px_rgba(137,208,237,0.4)] text-sm md:text-base shadow-lg"
              >
                🍽️ Explore Today&apos;s Menu
              </Link>
              <Link
                href="/register"
                className="px-8 py-4 glass-dark text-sky-200 font-bold rounded-xl hover:bg-surface-bright/40 transition-all text-sm md:text-base border border-outline-variant/30"
              >
                Become a Home Chef →
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slide indicator dots */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollTo(i)}
            className={`rounded-full transition-all duration-300 ${
              i === activeIndex
                ? "w-8 h-2 bg-primary"
                : "w-2 h-2 bg-on-surface/20 hover:bg-on-surface/40"
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-10 right-8 z-20 hidden md:flex flex-col items-center gap-2 text-on-surface-variant/30">
        <span className="text-[10px] tracking-widest uppercase rotate-90 origin-center translate-y-4">scroll</span>
        <div className="w-px h-12 bg-on-surface/15" />
      </div>

      {/* Bouncing chevron */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 mt-16 z-20 animate-bounce hidden sm:block" style={{ marginTop: 48 }}>
        <svg className="w-6 h-6 text-on-surface/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m19 9-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}
