import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Navbar } from "@/components/ui/Navbar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatPrice, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/lib/utils";

export const metadata = { title: "Chef Dashboard" };

export default async function ChefDashboardPage() {
  const session = await auth();
  if (!session || session.user.role !== "CHEF") redirect("/login");

  const chefId = session.user.id;

  // Parallel data fetch
  const [chef, activeDishes, recentOrders] = await Promise.all([
    prisma.user.findUnique({
      where: { id: chefId },
      select: { name: true, profilePhoto: true, bio: true, cuisines: true },
    }),
    prisma.dish.findMany({
      where: { chefId, isAvailableToday: true },
      select: { id: true },
    }),
    prisma.order.findMany({
      where: { orderItems: { some: { dish: { chefId } } } },
      include: {
        customer: { select: { name: true } },
        orderItems: {
          include: { dish: { select: { title: true } } },
          where: { dish: { chefId } },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  // Earnings this month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const deliveredOrders = await prisma.order.findMany({
    where: {
      status: "DELIVERED",
      createdAt: { gte: startOfMonth },
      orderItems: { some: { dish: { chefId } } },
    },
    include: {
      orderItems: { include: { dish: { select: { chefId: true } } } },
    },
  });

  const monthlyEarnings = deliveredOrders.reduce((sum, order) => {
    const chefItems = order.orderItems.filter((oi) => oi.dish.chefId === chefId);
    const chefRevenue = chefItems.reduce((s, oi) => s + oi.priceAtOrder * oi.quantity, 0);
    return sum + chefRevenue * 0.9;
  }, 0);

  const pendingCount = await prisma.order.count({
    where: { status: "PENDING", orderItems: { some: { dish: { chefId } } } },
  });

  const reviews = await prisma.review.findMany({
    where: { dish: { chefId } },
    select: { rating: true },
  });
  const avgRating = reviews.length
    ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length
    : null;

  const stats = [
    { label: "Active Listings", value: activeDishes.length, icon: "🍽️", color: "bg-gg-sky-tint text-gg-sky" },
    { label: "Pending Orders", value: pendingCount, icon: "⏳", color: "bg-yellow-50 text-yellow-700" },
    { label: "Earned This Month", value: formatPrice(monthlyEarnings), icon: "💰", color: "bg-gg-green-tint text-gg-green" },
    { label: "Avg Rating", value: avgRating ? `${avgRating.toFixed(1)} ⭐` : "No reviews yet", icon: "⭐", color: "bg-orange-50 text-orange-700" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={{ name: session.user.name!, email: session.user.email!, role: "CHEF", image: session.user.image }} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8 w-full">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-gg-muted text-sm">Welcome back,</p>
            <h1 className="text-2xl font-bold text-gg-ink">{chef?.name} 👨‍🍳</h1>
          </div>
          <div className="flex gap-3">
            <Link href="/chef/dishes/new" className="inline-flex items-center gap-2 bg-gg-sky text-white px-4 py-2 rounded-btn text-sm font-medium hover:bg-sky-600 transition-colors">
              + Add Dish
            </Link>
            <Link href="/chef/orders" className="inline-flex items-center gap-2 bg-white border border-gg-border text-gg-ink px-4 py-2 rounded-btn text-sm font-medium hover:bg-gg-bg transition-colors">
              View Orders
            </Link>
          </div>
        </div>

        {/* No bio notice */}
        {!chef?.bio && (
          <div className="mb-6 flex items-center gap-3 bg-gg-sky-tint border border-gg-sky/20 rounded-card px-4 py-3">
            <span>💡</span>
            <p className="text-sm text-gg-ink">
              Complete your chef profile to build customer trust.{" "}
              <Link href="/chef/onboarding" className="text-gg-sky font-medium underline">Set it up →</Link>
            </p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s) => (
            <Card key={s.label} className="text-center">
              <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-xl mb-3 ${s.color}`}>
                {s.icon}
              </div>
              <p className="text-xl font-bold text-gg-ink">{s.value}</p>
              <p className="text-xs text-gg-muted mt-0.5">{s.label}</p>
            </Card>
          ))}
        </div>

        {/* Recent Orders */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gg-ink">Recent Orders</h2>
            <Link href="/chef/orders" className="text-sm text-gg-sky hover:underline">View all →</Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-3xl mb-2">📭</p>
              <p className="text-gg-muted text-sm">No orders yet. Add dishes to get started!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/chef/orders`}
                  className="flex items-center justify-between p-3 rounded-btn bg-gg-bg hover:bg-gg-sky-tint transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gg-ink">{order.customer.name}</p>
                    <p className="text-xs text-gg-muted">
                      {order.orderItems.map((oi) => oi.dish.title).join(", ")} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-gg-ink">{formatPrice(order.totalAmount)}</span>
                    <Badge className={ORDER_STATUS_COLORS[order.status]}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { href: "/chef/dishes", icon: "🍲", label: "Manage Dishes" },
            { href: "/chef/orders", icon: "📋", label: "Order Queue" },
            { href: "/chef/earnings", icon: "📊", label: "Earnings" },
          ].map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="flex items-center gap-3 bg-white border border-gg-border rounded-card p-4 hover:border-gg-sky hover:bg-gg-sky-tint transition-all"
            >
              <span className="text-2xl">{a.icon}</span>
              <span className="text-sm font-medium text-gg-ink">{a.label}</span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
