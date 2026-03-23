import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/ui/Navbar";
import { Badge } from "@/components/ui/Badge";
import { DietBadge } from "@/components/ui/Badge";
import { formatPrice, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, PLATFORM_FEE } from "@/lib/utils";

export const metadata = { title: "Order Detail" };

const STATUS_STEPS = ["PENDING", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED"];

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) redirect("/login");

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      customer: { select: { name: true, phone: true } },
      orderItems: {
        include: {
          dish: {
            select: {
              id: true, title: true, photo: true, dietType: true, price: true,
              chef: { select: { id: true, name: true } },
            },
          },
        },
      },
      reviews: { select: { dishId: true } },
    },
  });

  if (!order || (order.customerId !== session.user.id && session.user.role !== "CHEF")) notFound();

  const currentStep = order.status === "CANCELLED" ? -1 : STATUS_STEPS.indexOf(order.status);
  const subtotal = order.orderItems.reduce((s, oi) => s + oi.priceAtOrder * oi.quantity, 0);
  const reviewedDishIds = order.reviews.map((r) => r.dishId);
  const needsReview = order.status === "DELIVERED" && order.orderItems.some((oi) => !reviewedDishIds.includes(oi.dishId));

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={{ name: session.user.name!, email: session.user.email!, role: session.user.role || "CUSTOMER", image: session.user.image }} />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 w-full">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/orders" className="text-gg-muted hover:text-gg-ink">←</Link>
          <div>
            <h1 className="text-xl font-bold text-gg-ink">Order #{order.id.slice(-6).toUpperCase()}</h1>
            <p className="text-xs text-gg-muted">{formatDate(order.createdAt)}</p>
          </div>
          <Badge className={`ml-auto ${ORDER_STATUS_COLORS[order.status]}`}>
            {ORDER_STATUS_LABELS[order.status]}
          </Badge>
        </div>

        {/* Review CTA */}
        {needsReview && (
          <Link href={`/review/${order.id}`} className="flex items-center justify-between bg-yellow-50 border border-yellow-200 rounded-card px-4 py-3 mb-5 hover:bg-yellow-100 transition-colors">
            <div className="flex items-center gap-2">
              <span className="text-lg">⭐</span>
              <div>
                <p className="text-sm font-medium text-yellow-800">How was your meal?</p>
                <p className="text-xs text-yellow-700">Leave a review to help others</p>
              </div>
            </div>
            <span className="text-xs font-medium text-yellow-700">Rate now →</span>
          </Link>
        )}

        {/* Status tracker */}
        {order.status !== "CANCELLED" && (
          <div className="bg-white rounded-card border border-gg-border shadow-card p-5 mb-5">
            <h2 className="text-sm font-semibold text-gg-ink mb-4">Order Progress</h2>
            <div className="relative">
              {/* Progress line */}
              <div className="absolute top-3.5 left-3 right-3 h-0.5 bg-gg-border" />
              <div
                className="absolute top-3.5 left-3 h-0.5 bg-gg-sky transition-all"
                style={{ width: currentStep <= 0 ? "0%" : `${(currentStep / (STATUS_STEPS.length - 1)) * 100}%` }}
              />

              <div className="relative flex justify-between">
                {STATUS_STEPS.map((step, i) => {
                  const done = i <= currentStep;
                  const active = i === currentStep;
                  return (
                    <div key={step} className="flex flex-col items-center gap-1.5">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold z-10 ${done ? "bg-gg-sky text-white" : "bg-white border-2 border-gg-border text-gg-border"} ${active ? "ring-2 ring-gg-sky ring-offset-2" : ""}`}>
                        {done ? "✓" : i + 1}
                      </div>
                      <span className={`text-xs text-center hidden sm:block ${done ? "text-gg-sky font-medium" : "text-gg-muted"}`} style={{ maxWidth: "64px" }}>
                        {ORDER_STATUS_LABELS[step].split(" ")[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Dishes */}
        <div className="bg-white rounded-card border border-gg-border shadow-card p-5 mb-5">
          <h2 className="text-sm font-semibold text-gg-ink mb-3">Items Ordered</h2>
          <div className="space-y-3">
            {order.orderItems.map((oi) => (
              <div key={oi.dishId} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <DietBadge type={oi.dish.dietType as "VEG" | "NON_VEG" | "EGG"} />
                  <div>
                    <p className="text-sm font-medium text-gg-ink">{oi.quantity}× {oi.dish.title}</p>
                    <p className="text-xs text-gg-muted">by {oi.dish.chef.name}</p>
                  </div>
                </div>
                <span className="text-sm font-medium text-gg-muted">{formatPrice(oi.priceAtOrder * oi.quantity)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery info */}
        <div className="bg-white rounded-card border border-gg-border shadow-card p-5 mb-5">
          <h2 className="text-sm font-semibold text-gg-ink mb-3">Delivery Details</h2>
          <p className="text-sm text-gg-muted">{order.deliveryAddress}</p>
          {order.deliveryInstructions && (
            <p className="text-xs text-gg-muted mt-2 italic">💬 {order.deliveryInstructions}</p>
          )}
        </div>

        {/* Bill */}
        <div className="bg-white rounded-card border border-gg-border shadow-card p-5">
          <h2 className="text-sm font-semibold text-gg-ink mb-3">Bill Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gg-muted">
              <span>Item subtotal</span><span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gg-muted">
              <span>Delivery &amp; service fee</span><span>{formatPrice(PLATFORM_FEE)}</span>
            </div>
            <div className="flex justify-between font-bold text-gg-ink border-t border-gg-border pt-2 mt-2">
              <span>Total paid</span><span>{formatPrice(order.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-xs text-gg-muted">
              <span>Payment</span>
              <span>{order.paymentMethod === "COD" ? "Cash on Delivery" : "Online"}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
