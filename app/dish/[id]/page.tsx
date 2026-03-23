"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { DietBadge, Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { StarRatingDisplay } from "@/components/ui/StarRating";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatPrice, formatTime, formatDate } from "@/lib/utils";
import { useCart } from "@/components/CartContext";
import { useSession } from "next-auth/react";

export default function DishDetailPage() {
  const { data: session } = useSession();
  const params = useParams();
  const { addItem, items } = useCart();
  const [dish, setDish] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/dishes/${params.id}`)
      .then((r) => r.json())
      .then((json) => { if (json.success) setDish(json.data); })
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-gg-bg">
        <Navbar user={null} />
        <main className="max-w-3xl mx-auto px-4 py-8 w-full">
          <Skeleton className="h-72 w-full rounded-card mb-6" />
          <Skeleton className="h-8 w-2/3 mb-3" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </main>
      </div>
    );
  }

  if (!dish) return <div className="p-8 text-center text-gg-muted">Dish not found</div>;

  const d = dish as {
    id: string; title: string; description: string; cuisine: string;
    dietType: "VEG" | "NON_VEG" | "EGG"; price: number;
    quantityAvailable: number; quantityOrdered: number;
    photo: string | null; availableFrom: string | null; availableTill: string | null;
    avgRating: number | null;
    chef: { id: string; name: string; profilePhoto: string | null; bio: string | null; city: string | null; fssaiNumber: string | null };
    reviews: { id: string; rating: number; comment: string | null; createdAt: string; customer: { name: string } }[];
  };

  const inCart = items.find((i) => i.dishId === d.id);
  const remaining = d.quantityAvailable - d.quantityOrdered;
  const soldOut = remaining <= 0;

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: session.user.role || "CUSTOMER", image: session.user.image } : null} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 w-full">
        <Link href="/browse" className="text-sm text-gg-muted hover:text-gg-sky mb-4 inline-block">← Back to Browse</Link>

        {/* Hero photo */}
        <div className="relative h-64 md:h-80 rounded-card overflow-hidden bg-gg-bg mb-6">
          {d.photo ? (
            <Image src={d.photo} alt={d.title} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-7xl">🍲</div>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-5">
            {/* Title + badges */}
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                <DietBadge type={d.dietType} />
                <Badge variant="sky">{d.cuisine}</Badge>
                {d.availableFrom && <Badge variant="green">{formatTime(d.availableFrom)} – {formatTime(d.availableTill!)}</Badge>}
              </div>
              <h1 className="text-2xl font-bold text-gg-ink">{d.title}</h1>
              {d.avgRating && (
                <div className="mt-1">
                  <StarRatingDisplay rating={d.avgRating} count={d.reviews.length} size="md" />
                </div>
              )}
              <p className="text-gg-muted text-sm mt-3 leading-relaxed">{d.description}</p>
            </div>

            {/* Chef card */}
            <div className="bg-white rounded-card border border-gg-border p-4 shadow-card">
              <p className="text-xs text-gg-muted font-medium uppercase tracking-wide mb-3">Chef</p>
              <Link href={`/chef/${d.chef.id}`} className="flex items-center gap-3 group">
                <Avatar name={d.chef.name} photo={d.chef.profilePhoto} size="lg" />
                <div>
                  <p className="font-semibold text-gg-ink group-hover:text-gg-sky">{d.chef.name}</p>
                  {d.chef.city && <p className="text-xs text-gg-muted">{d.chef.city}</p>}
                  {d.chef.fssaiNumber && (
                    <span className="inline-block mt-1 text-xs bg-gg-green-tint text-gg-green px-2 py-0.5 rounded-full">✓ FSSAI Certified</span>
                  )}
                </div>
              </Link>
              {d.chef.bio && <p className="text-xs text-gg-muted mt-3 leading-relaxed">{d.chef.bio}</p>}
            </div>

            {/* Reviews */}
            {d.reviews.length > 0 && (
              <div>
                <h2 className="font-semibold text-gg-ink mb-3">Customer Reviews</h2>
                <div className="space-y-3">
                  {d.reviews.map((r) => (
                    <div key={r.id} className="bg-white rounded-card border border-gg-border p-4 shadow-card">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gg-ink">
                          {r.customer.name.split(" ")[0]} {r.customer.name.split(" ")[1]?.[0]}.
                        </span>
                        <StarRatingDisplay rating={r.rating} />
                      </div>
                      {r.comment && <p className="text-sm text-gg-muted">{r.comment}</p>}
                      <p className="text-xs text-gg-border mt-1">{formatDate(r.createdAt)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky order panel */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-card border border-gg-border p-5 shadow-card sticky top-20">
              <div className="text-2xl font-bold text-gg-ink mb-1">{formatPrice(d.price)}</div>
              <p className="text-xs text-gg-muted mb-4">per serving</p>

              {remaining > 0 && remaining <= 5 && (
                <div className="text-xs text-orange-600 bg-orange-50 px-3 py-2 rounded mb-3">
                  ⚡ Only {remaining} serving{remaining > 1 ? "s" : ""} left today
                </div>
              )}

              <Button
                variant="primary"
                size="lg"
                className="w-full mb-3"
                disabled={soldOut}
                onClick={() => {
                  addItem({ dishId: d.id, title: d.title, price: d.price, photo: d.photo, chefId: d.chef.id, chefName: d.chef.name });
                  toast.success("Added to cart! 🛒");
                }}
              >
                {soldOut ? "Sold Out Today" : inCart ? `Add More (${inCart.quantity} in cart)` : "Add to Cart"}
              </Button>

              <Link href="/cart">
                <Button variant="outline" size="md" className="w-full">View Cart</Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
