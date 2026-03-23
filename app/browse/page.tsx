"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { DishCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { DishCard } from "@/components/DishCard";
import { useCart } from "@/components/CartContext";
import { CUISINE_OPTIONS, formatPrice, PLATFORM_FEE } from "@/lib/utils";
import { useSession } from "next-auth/react";

type Dish = {
  id: string;
  title: string;
  cuisine: string;
  dietType: "VEG" | "NON_VEG" | "EGG";
  price: number;
  photo: string | null;
  quantityAvailable: number;
  quantityOrdered: number;
  avgRating: number | null;
  reviewCount: number;
  chef: { id: string; name: string; profilePhoto: string | null; city: string | null };
};

export default function BrowsePage() {
  const { data: session } = useSession();
  const { count, total } = useCart();
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [dietFilter, setDietFilter] = useState("ALL");
  const [cuisineFilter, setCuisineFilter] = useState("ALL");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (dietFilter !== "ALL") params.set("dietType", dietFilter);
    if (cuisineFilter !== "ALL") params.set("cuisine", cuisineFilter);
    fetch(`/api/dishes?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => { if (json.success) setDishes(json.data); })
      .finally(() => setLoading(false));
  }, [dietFilter, cuisineFilter]);

  const sorted = [...dishes].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating") return (b.avgRating || 0) - (a.avgRating || 0);
    return 0;
  });

  const user = session?.user
    ? { name: session.user.name!, email: session.user.email!, role: session.user.role || "CUSTOMER", image: session.user.image }
    : null;

  return (
    <div className="flex flex-col min-h-screen bg-surface">
      <Navbar user={user} />

      {/* Hero header — green-to-surface gradient with dot pattern */}
      <div className="relative overflow-hidden">
        <div className="bg-gradient-to-r from-secondary-container via-surface-container to-surface px-6 sm:px-8 lg:px-12 py-14">
          {/* Dot grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `radial-gradient(circle, #89d0ed 1px, transparent 1px)`,
              backgroundSize: "28px 28px",
            }}
          />
          {/* Glow accent */}
          <div className="absolute -right-20 top-0 w-72 h-72 rounded-full bg-primary/8 blur-3xl" />

          <div className="relative z-10 max-w-7xl mx-auto">
            <span className="inline-block px-4 py-1.5 rounded-full bg-secondary-container/60 text-on-secondary-container text-xs font-label font-bold uppercase tracking-widest mb-4">
              Curated Selection
            </span>
            <h1 className="font-headline text-3xl md:text-5xl font-extrabold text-on-surface mb-3 tracking-tight leading-[1.1]">
              Discover the{" "}
              <span className="bg-gradient-to-r from-primary to-primary-fixed bg-clip-text text-transparent italic">Soul</span>
              {" "}of the Neighbourhood
            </h1>
            <p className="text-on-surface-variant text-sm max-w-md leading-relaxed">
              Artisan dishes prepared by local chefs, delivered from their hearth to your table.
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32 md:pb-8 w-full flex-1">

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6 pb-5 border-b border-outline-variant/10">
          {/* Diet filter pills */}
          <div className="flex bg-surface-container-high border border-outline-variant/15 rounded-xl p-1 gap-1">
            {[
              { val: "ALL",     label: "All" },
              { val: "VEG",     label: "🟢 Veg" },
              { val: "NON_VEG", label: "🔴 Non-veg" },
              { val: "EGG",     label: "🟡 Egg" },
            ].map((f) => (
              <button
                key={f.val}
                onClick={() => setDietFilter(f.val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-label font-medium transition-all ${
                  dietFilter === f.val
                    ? "bg-secondary text-on-secondary shadow-sm font-bold"
                    : "text-on-surface-variant/60 hover:text-on-surface hover:bg-surface-bright/50"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Cuisine dropdown */}
          <select
            value={cuisineFilter}
            onChange={(e) => setCuisineFilter(e.target.value)}
            className="h-9 px-3 rounded-xl border border-outline-variant/15 bg-surface-container-high text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent"
          >
            <option value="ALL">All Cuisines</option>
            {CUISINE_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-9 px-3 rounded-xl border border-outline-variant/15 bg-surface-container-high text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent ml-auto"
          >
            <option value="newest">Newest first</option>
            <option value="rating">Highest rated</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>

        {/* Result count */}
        {!loading && (
          <p className="text-xs text-on-surface-variant/40 font-label font-bold uppercase tracking-wider mb-5">
            {sorted.length} dish{sorted.length !== 1 ? "es" : ""} available today
          </p>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => <DishCardSkeleton key={i} />)}
          </div>
        ) : sorted.length === 0 ? (
          <EmptyState
            icon="🍽️"
            heading="No dishes available right now"
            subtext="Check back later — home chefs update their menus daily."
            cta={{ label: "Become a Chef →", href: "/register" }}
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {sorted.map((dish, index) => (
              <motion.div
                key={dish.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.4) }}
              >
                <DishCard dish={dish} />
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Floating cart bar */}
      {count > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4 md:bottom-6">
          <Link
            href="/cart"
            className="flex items-center justify-between bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-2xl px-5 py-4 shadow-[0_8px_32px_rgba(137,208,237,0.35)] max-w-lg mx-auto hover:opacity-90 transition-opacity"
          >
            <div className="flex items-center gap-2.5">
              <span className="bg-on-primary text-primary font-bold text-xs w-6 h-6 rounded-full flex items-center justify-center">
                {count}
              </span>
              <span className="font-semibold">View Cart</span>
            </div>
            <span className="font-bold">{formatPrice(total + PLATFORM_FEE)}</span>
          </Link>
        </div>
      )}

      <Footer />
    </div>
  );
}
