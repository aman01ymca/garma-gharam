import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/ui/Navbar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatPrice, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/lib/utils";

export const metadata = { title: "My Orders" };

export default async function OrdersPage() {
  const session = await auth();
  if (!session) redirect("/login?callbackUrl=/orders");

  const orders = await prisma.order.findMany({
    where: { customerId: session.user.id },
    include: {
      orderItems: {
        include: { dish: { select: { title: true, photo: true } } },
      },
      reviews: { select: { id: true, dishId: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={{ name: session.user.name!, email: session.user.email!, role: "CUSTOMER", image: session.user.image }} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 w-full">
        <h1 className="text-2xl font-bold text-gg-ink mb-6">My Orders</h1>

        {orders.length === 0 ? (
          <EmptyState
            icon="📦"
            heading="No orders yet"
            subtext="Browse today's dishes from home chefs and place your first order."
            cta={{ label: "Browse Dishes", href: "/browse" }}
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const reviewed = order.reviews.map((r) => r.dishId);
              const needsReview = order.status === "DELIVERED" &&
                order.orderItems.some((oi) => !reviewed.includes(oi.dishId));

              return (
                <Link key={order.id} href={`/orders/${order.id}`}>
                  <div className="bg-white rounded-card border border-gg-border shadow-card p-5 hover:border-gg-sky transition-colors cursor-pointer">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <p className="text-xs text-gg-muted">Order #{order.id.slice(-6).toUpperCase()}</p>
                        <p className="text-xs text-gg-muted">{formatDate(order.createdAt)}</p>
                      </div>
                      <Badge className={ORDER_STATUS_COLORS[order.status]}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </Badge>
                    </div>

                    <div className="space-y-1 mb-3">
                      {order.orderItems.map((oi) => (
                        <p key={oi.dishId} className="text-sm text-gg-ink">
                          {oi.quantity}× {oi.dish.title}
                        </p>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gg-ink">{formatPrice(order.totalAmount)}</span>
                      {needsReview && (
                        <Link
                          href={`/review/${order.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 px-3 py-1 rounded-full hover:bg-yellow-100 transition-colors"
                        >
                          ⭐ Rate this order
                        </Link>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
