"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { Navbar } from "@/components/ui/Navbar";
import { Badge, DietBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { DishCardSkeleton } from "@/components/ui/Skeleton";
import { formatPrice, formatTime } from "@/lib/utils";
import { useSession } from "next-auth/react";

type Dish = {
  id: string;
  title: string;
  description: string;
  cuisine: string;
  dietType: "VEG" | "NON_VEG" | "EGG";
  price: number;
  quantityAvailable: number;
  quantityOrdered: number;
  photo: string | null;
  isAvailableToday: boolean;
  availableFrom: string | null;
  availableTill: string | null;
};

export default function ChefDishesPage() {
  const { data: session } = useSession();
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dishes?all=true&chefId=" + (session?.user as { id?: string })?.id)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setDishes(json.data);
      })
      .finally(() => setLoading(false));
  }, [session]);

  const toggleAvailability = async (dishId: string) => {
    setToggling(dishId);
    try {
      const res = await fetch(`/api/dishes/${dishId}/toggle`, { method: "PATCH" });
      const json = await res.json();
      if (json.success) {
        setDishes((prev) => prev.map((d) => d.id === dishId ? { ...d, isAvailableToday: json.data.isAvailableToday } : d));
        toast.success(json.data.isAvailableToday ? "Dish is now available today" : "Dish hidden for today");
      }
    } catch {
      toast.error("Failed to update availability");
    } finally {
      setToggling(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: "CHEF", image: session.user.image } : null} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8 w-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gg-ink">My Dishes</h1>
            <p className="text-gg-muted text-sm mt-0.5">{dishes.length} dish{dishes.length !== 1 ? "es" : ""} total</p>
          </div>
          <Link href="/chef/dishes/new">
            <Button variant="primary">+ Add New Dish</Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => <DishCardSkeleton key={i} />)}
          </div>
        ) : dishes.length === 0 ? (
          <EmptyState
            icon="🍳"
            heading="No dishes yet"
            subtext="Create your first dish and start receiving orders from hungry customers."
            cta={{ label: "Add Your First Dish", href: "/chef/dishes/new" }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dishes.map((dish) => (
              <div key={dish.id} className="bg-white rounded-card border border-gg-border shadow-card overflow-hidden">
                <div className="relative h-40 bg-gg-bg">
                  {dish.photo ? (
                    <Image src={dish.photo} alt={dish.title} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">🍲</div>
                  )}
                  {/* Availability overlay */}
                  {!dish.isAvailableToday && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="text-white text-sm font-medium bg-black/60 px-3 py-1 rounded-full">Hidden today</span>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-gg-ink">{dish.title}</h3>
                    <span className="font-bold text-gg-sky flex-shrink-0">{formatPrice(dish.price)}</span>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <DietBadge type={dish.dietType} />
                    <Badge variant="sky">{dish.cuisine}</Badge>
                    {dish.availableFrom && (
                      <Badge variant="green">{formatTime(dish.availableFrom)} – {formatTime(dish.availableTill!)}</Badge>
                    )}
                  </div>

                  <div className="text-xs text-gg-muted mb-4">
                    {dish.quantityOrdered}/{dish.quantityAvailable} servings ordered today
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/chef/dishes/${dish.id}/edit`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">Edit</Button>
                    </Link>
                    <Button
                      size="sm"
                      variant={dish.isAvailableToday ? "primary" : "ghost"}
                      loading={toggling === dish.id}
                      onClick={() => toggleAvailability(dish.id)}
                      className={`flex-1 ${!dish.isAvailableToday ? "text-gg-muted border border-gg-border" : ""}`}
                    >
                      {dish.isAvailableToday ? "Available ✓" : "Mark Available"}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
