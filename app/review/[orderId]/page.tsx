"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Navbar } from "@/components/ui/Navbar";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { StarRatingInput } from "@/components/ui/StarRating";
import { useSession } from "next-auth/react";

type OrderItem = {
  dishId: string;
  dish: { id: string; title: string; photo: string | null };
  quantity: number;
};

type Order = {
  id: string;
  status: string;
  orderItems: OrderItem[];
  reviews: { dishId: string }[];
};

export default function ReviewPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const orderId = params.orderId as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${orderId}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          setOrder(json.data);
          // Init ratings to 0
          const initRatings: Record<string, number> = {};
          json.data.orderItems.forEach((oi: OrderItem) => { initRatings[oi.dishId] = 0; });
          setRatings(initRatings);
        }
      })
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <div className="p-8 text-center text-gg-muted">Loading…</div>;
  if (!order) return <div className="p-8 text-center text-gg-muted">Order not found</div>;

  const reviewedIds = order.reviews.map((r) => r.dishId);
  const unreviewed = order.orderItems.filter((oi) => !reviewedIds.includes(oi.dishId));

  if (unreviewed.length === 0) {
    return (
      <div className="flex flex-col min-h-screen bg-gg-bg">
        <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: "CUSTOMER", image: session.user.image } : null} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-4xl mb-3">✅</p>
            <h2 className="font-bold text-gg-ink text-lg mb-1">Already reviewed!</h2>
            <p className="text-gg-muted text-sm mb-5">You have already submitted reviews for this order.</p>
            <Link href="/orders"><Button variant="primary">View Orders</Button></Link>
          </div>
        </main>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const unrated = unreviewed.find((oi) => !ratings[oi.dishId]);
    if (unrated) {
      toast.error(`Please rate ${unrated.dish.title}`);
      return;
    }

    setSubmitting(true);
    try {
      const results = await Promise.all(
        unreviewed.map((oi) =>
          fetch("/api/reviews", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId,
              dishId: oi.dishId,
              rating: ratings[oi.dishId],
              comment: comments[oi.dishId] || undefined,
            }),
          }).then((r) => r.json())
        )
      );

      const failed = results.find((r) => !r.success);
      if (failed) throw new Error(failed.error);

      toast.success("Thank you for your review! 🌟");
      router.push("/orders");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: "CUSTOMER", image: session.user.image } : null} />

      <main className="max-w-lg mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 w-full">
        <Link href="/orders" className="text-sm text-gg-muted hover:text-gg-sky mb-4 inline-block">← Back to Orders</Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gg-ink">How was your meal?</h1>
          <p className="text-gg-muted text-sm mt-1">Your feedback helps home chefs improve and other customers decide.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {unreviewed.map((oi) => (
            <div key={oi.dishId} className="bg-white rounded-card border border-gg-border shadow-card p-5">
              <h3 className="font-semibold text-gg-ink mb-4">{oi.dish.title}</h3>

              <div className="mb-4">
                <p className="text-sm text-gg-muted mb-2">Your rating *</p>
                <StarRatingInput
                  value={ratings[oi.dishId] || 0}
                  onChange={(rating) => setRatings((prev) => ({ ...prev, [oi.dishId]: rating }))}
                  size="lg"
                />
              </div>

              <Textarea
                label="Comment (optional)"
                placeholder="What did you like? Any suggestions for the chef?"
                rows={2}
                maxLength={200}
                value={comments[oi.dishId] || ""}
                onChange={(e) => setComments((prev) => ({ ...prev, [oi.dishId]: e.target.value }))}
                hint={`${(comments[oi.dishId] || "").length}/200`}
              />
            </div>
          ))}

          <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
            Submit Review{unreviewed.length > 1 ? "s" : ""}
          </Button>
        </form>
      </main>
    </div>
  );
}
