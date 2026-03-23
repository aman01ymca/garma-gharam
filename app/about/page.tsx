import Link from "next/link";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { auth } from "@/lib/auth";

export const metadata = {
  title: "About Garma Gharam",
  description: "Garma Gharam empowers home chefs to earn from their cooking while giving customers access to authentic home-cooked food.",
};

export default async function AboutPage() {
  const session = await auth();

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: session.user.role || "CUSTOMER", image: session.user.image } : null} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 pb-16 w-full">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="text-5xl mb-4">🍛</div>
          <h1 className="text-3xl md:text-4xl font-bold text-gg-ink mb-3">
            गरमा घरम — गर्म और घर से
          </h1>
          <p className="text-gg-sky font-semibold">Hot &amp; served from home</p>
        </div>

        {/* Why this exists */}
        <div className="bg-white rounded-card border border-gg-border shadow-card p-6 mb-6">
          <h2 className="text-xl font-bold text-gg-ink mb-3">Why Garma Gharam exists</h2>
          <p className="text-gg-muted leading-relaxed mb-3">
            Every evening, across millions of Indian homes, someone's mother, grandmother, or aunt is cooking
            something extraordinary — dal that took four hours, roti made fresh on the tawa, fish curry
            passed down through generations. Yet this food almost never leaves the house.
          </p>
          <p className="text-gg-muted leading-relaxed mb-3">
            Meanwhile, millions of office workers, students, and bachelors eat from restaurants
            that no matter how expensive, never quite taste like home.
          </p>
          <p className="text-gg-muted leading-relaxed font-medium text-gg-ink">
            Garma Gharam exists to connect these two sides — and to put money in the hands of
            the people doing the actual cooking.
          </p>
        </div>

        {/* Mission */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gg-sky-tint rounded-card border border-gg-sky/20 p-5">
            <div className="text-2xl mb-3">👩‍🍳</div>
            <h3 className="font-bold text-gg-ink mb-2">For Home Chefs</h3>
            <p className="text-sm text-gg-muted leading-relaxed">
              Earn from skills you already have. No restaurant license required.
              Set your own hours. List only what you cook today. We handle the
              marketplace — you focus on the food.
            </p>
          </div>
          <div className="bg-gg-green-tint rounded-card border border-gg-green/20 p-5">
            <div className="text-2xl mb-3">🍽️</div>
            <h3 className="font-bold text-gg-ink mb-2">For Customers</h3>
            <p className="text-sm text-gg-muted leading-relaxed">
              Get access to real, fresh, home-cooked food — not reheated, not frozen.
              Know exactly who made your food. Support local home chefs in your
              neighbourhood while eating the best food in the city.
            </p>
          </div>
        </div>

        {/* How it works */}
        <div className="bg-white rounded-card border border-gg-border shadow-card p-6 mb-6">
          <h2 className="text-xl font-bold text-gg-ink mb-4">The Two-Sided Marketplace</h2>
          <div className="space-y-4">
            {[
              { icon: "📋", title: "Chefs list their daily menu", desc: "Each morning, chefs post what they're cooking that day with photos, pricing, and availability windows. No commitment, no monthly fee." },
              { icon: "🛒", title: "Customers browse and order", desc: "Customers discover home chefs nearby, browse the day's menu, and order directly through the platform. Cash on delivery." },
              { icon: "📦", title: "Food gets delivered", desc: "The chef prepares and delivers (or arranges delivery) within their stated window. Real-time order tracking on both sides." },
              { icon: "💰", title: "Chefs get paid", desc: "Platform takes 10% commission — the rest goes to the chef. Fair, transparent, and calculated per order." },
            ].map((s) => (
              <div key={s.title} className="flex gap-4">
                <div className="w-10 h-10 bg-gg-bg rounded-full flex items-center justify-center text-xl flex-shrink-0">{s.icon}</div>
                <div>
                  <p className="font-semibold text-gg-ink text-sm">{s.title}</p>
                  <p className="text-sm text-gg-muted mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center bg-gg-sky-tint rounded-card border border-gg-sky/20 p-8">
          <h2 className="text-xl font-bold text-gg-ink mb-2">Ready to join?</h2>
          <p className="text-gg-muted text-sm mb-5">Whether you cook or you eat, there&apos;s a place for you.</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link href="/register" className="bg-gg-sky text-white px-5 py-2.5 rounded-btn font-medium text-sm hover:bg-sky-600 transition-colors">
              Join as Customer
            </Link>
            <Link href="/register" className="bg-gg-green text-white px-5 py-2.5 rounded-btn font-medium text-sm hover:bg-gg-green-forest transition-colors">
              Become a Chef
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
