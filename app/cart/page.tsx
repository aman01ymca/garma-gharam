"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Navbar } from "@/components/ui/Navbar";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatPrice, PLATFORM_FEE } from "@/lib/utils";
import { useCart } from "@/components/CartContext";
import { useSession } from "next-auth/react";

const schema = z.object({
  deliveryAddress: z.string().min(10, "Please enter your full delivery address"),
  deliveryInstructions: z.string().optional(),
  paymentMethod: z.enum(["COD", "ONLINE"]),
});

type FormData = z.infer<typeof schema>;

export default function CartPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { items, updateQty, removeItem, clearCart, total, count } = useCart();
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "ONLINE">("COD");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/cart");
    }
  }, [status, router]);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { paymentMethod: "COD" },
  });

  if (items.length === 0) {
    return (
      <div className="flex flex-col min-h-screen bg-gg-bg">
        <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: session.user.role || "CUSTOMER", image: session.user.image } : null} />
        <main className="flex-1 flex items-center justify-center">
          <EmptyState
            icon="🛒"
            heading="Your cart is empty"
            subtext="Browse today's dishes from home chefs near you."
            cta={{ label: "Browse Dishes", href: "/browse" }}
          />
        </main>
      </div>
    );
  }

  // Show loading while session is resolving
  if (status === "loading") return null;

  const onSubmit = async (data: FormData) => {
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ dishId: i.dishId, quantity: i.quantity })),
          deliveryAddress: data.deliveryAddress,
          deliveryInstructions: data.deliveryInstructions || undefined,
          paymentMethod,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      clearCart();
      toast.success("Order placed! 🎉 The chef will confirm shortly.");
      router.push(`/orders/${json.data.id}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to place order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  const grandTotal = total + PLATFORM_FEE;

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: session.user.role || "CUSTOMER", image: session.user.image } : null} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 w-full">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gg-ink">Your Cart ({count} item{count !== 1 ? "s" : ""})</h1>
          <Link href="/browse" className="text-sm text-gg-sky hover:underline">+ Add more</Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Items */}
          <div className="md:col-span-2 space-y-3">
            {items.map((item) => (
              <div key={item.dishId} className="bg-white rounded-card border border-gg-border shadow-card p-4 flex gap-3">
                <div className="relative w-16 h-16 rounded-btn overflow-hidden bg-gg-bg flex-shrink-0">
                  {item.photo ? <Image src={item.photo} alt={item.title} fill className="object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">🍲</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gg-ink text-sm truncate">{item.title}</p>
                  <p className="text-xs text-gg-muted">by {item.chefName}</p>
                  <p className="text-sm font-semibold text-gg-sky mt-1">{formatPrice(item.price)} × {item.quantity} = {formatPrice(item.price * item.quantity)}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => updateQty(item.dishId, item.quantity - 1)} className="w-7 h-7 rounded-full border border-gg-border flex items-center justify-center text-gg-muted hover:text-gg-ink hover:border-gg-ink">−</button>
                  <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => updateQty(item.dishId, item.quantity + 1)} className="w-7 h-7 rounded-full border border-gg-border flex items-center justify-center text-gg-muted hover:text-gg-sky hover:border-gg-sky">+</button>
                  <button onClick={() => removeItem(item.dishId)} className="ml-2 text-red-400 hover:text-red-600 text-xs">✕</button>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary + form */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-card border border-gg-border shadow-card p-5 space-y-4 sticky top-20">
              {/* Totals */}
              <div>
                <h2 className="font-semibold text-gg-ink mb-3">Order Summary</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gg-muted">
                    <span>Subtotal</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between text-gg-muted">
                    <span>Delivery & service fee</span>
                    <span>{formatPrice(PLATFORM_FEE)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-gg-ink border-t border-gg-border pt-2 mt-2">
                    <span>Total</span>
                    <span>{formatPrice(grandTotal)}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Textarea
                  label="Delivery Address *"
                  placeholder="Flat no., building, street, area, city, pincode"
                  rows={3}
                  error={errors.deliveryAddress?.message}
                  {...register("deliveryAddress")}
                />
                <Textarea
                  label="Delivery Instructions (optional)"
                  placeholder="e.g. Call when at gate, leave at door…"
                  rows={2}
                  {...register("deliveryInstructions")}
                />

                {/* Payment */}
                <div>
                  <p className="text-sm font-medium text-gg-ink mb-2">Payment Method</p>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("COD")}
                      className={`w-full flex items-center gap-3 p-3 rounded-btn border text-sm transition-all ${paymentMethod === "COD" ? "border-gg-sky bg-gg-sky-tint" : "border-gg-border bg-white"}`}
                    >
                      <span>💵</span>
                      <span className="font-medium">Cash on Delivery</span>
                    </button>
                    <div className={`w-full flex items-center gap-3 p-3 rounded-btn border text-sm opacity-50 cursor-not-allowed border-gg-border bg-white`}>
                      <span>💳</span>
                      <span className="font-medium">Online Payment</span>
                      <span className="ml-auto text-xs bg-gg-border px-2 py-0.5 rounded-full">Coming soon</span>
                    </div>
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" loading={placing} className="w-full">
                  Place Order — {formatPrice(grandTotal)}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
