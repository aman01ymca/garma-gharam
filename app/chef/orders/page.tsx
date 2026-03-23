"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Navbar } from "@/components/ui/Navbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatPrice, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/lib/utils";
import { useSession } from "next-auth/react";

type OrderItem = { dish: { title: string; chefId: string }; quantity: number; priceAtOrder: number };
type Order = {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  deliveryAddress: string;
  deliveryInstructions: string | null;
  customer: { name: string; phone: string | null };
  orderItems: OrderItem[];
};

const STATUS_TABS = ["PENDING", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];
const NEXT_STATUS: Record<string, string | null> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "PREPARING",
  PREPARING: "READY",
  READY: "OUT_FOR_DELIVERY",
  OUT_FOR_DELIVERY: "DELIVERED",
  DELIVERED: null,
  CANCELLED: null,
};
const NEXT_LABEL: Record<string, string> = {
  PENDING: "✅ Confirm Order",
  CONFIRMED: "👨‍🍳 Start Preparing",
  PREPARING: "✔️ Mark Ready",
  READY: "🛵 Out for Delivery",
  OUT_FOR_DELIVERY: "🎉 Mark Delivered",
};

export default function ChefOrdersPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("PENDING");
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchOrders = () => {
    setLoading(true);
    fetch("/api/orders")
      .then((r) => r.json())
      .then((json) => { if (json.success) setOrders(json.data); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (orderId: string, status: string) => {
    setUpdating(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      toast.success(`Order ${ORDER_STATUS_LABELS[status]}`);
      fetchOrders();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setUpdating(null);
    }
  };

  const filtered = orders.filter((o) => o.status === activeTab);
  const counts = STATUS_TABS.reduce((acc, s) => { acc[s] = orders.filter((o) => o.status === s).length; return acc; }, {} as Record<string, number>);

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: "CHEF", image: session.user.image } : null} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 w-full">
        <h1 className="text-2xl font-bold text-gg-ink mb-6">Order Queue</h1>

        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-gg-border rounded-card p-1 mb-6 overflow-x-auto">
          {STATUS_TABS.slice(0, 6).map((s) => (
            <button
              key={s}
              onClick={() => setActiveTab(s)}
              className={`flex-shrink-0 px-3 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === s ? "bg-gg-sky text-white" : "text-gg-muted hover:text-gg-ink"}`}
            >
              {ORDER_STATUS_LABELS[s]}
              {counts[s] > 0 && (
                <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${activeTab === s ? "bg-white/20 text-white" : "bg-gg-border text-gg-ink"}`}>
                  {counts[s]}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-10 text-gg-muted">Loading orders…</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="📭"
            heading={`No ${ORDER_STATUS_LABELS[activeTab].toLowerCase()} orders`}
            subtext="New orders will appear here when customers place them."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((order) => {
              const nextStatus = NEXT_STATUS[order.status];
              return (
                <div key={order.id} className="bg-white rounded-card border border-gg-border shadow-card p-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gg-ink">{order.customer.name}</span>
                        {order.customer.phone && (
                          <a href={`tel:${order.customer.phone}`} className="text-xs text-gg-sky">{order.customer.phone}</a>
                        )}
                      </div>
                      <p className="text-xs text-gg-muted mt-0.5">{formatDate(order.createdAt)} · Order #{order.id.slice(-6).toUpperCase()}</p>
                    </div>
                    <Badge className={ORDER_STATUS_COLORS[order.status]}>{ORDER_STATUS_LABELS[order.status]}</Badge>
                  </div>

                  {/* Items */}
                  <div className="space-y-1 mb-4">
                    {order.orderItems.map((oi, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span className="text-gg-ink">{oi.quantity}× {oi.dish.title}</span>
                        <span className="text-gg-muted">{formatPrice(oi.priceAtOrder * oi.quantity)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm font-semibold pt-2 border-t border-gg-border mt-2">
                      <span>Total</span>
                      <span className="text-gg-ink">{formatPrice(order.totalAmount)}</span>
                    </div>
                  </div>

                  {/* Delivery info */}
                  <div className="text-xs text-gg-muted bg-gg-bg rounded px-3 py-2 mb-4">
                    📍 {order.deliveryAddress}
                    {order.deliveryInstructions && <span className="block mt-0.5">💬 {order.deliveryInstructions}</span>}
                  </div>

                  {/* Action button */}
                  {nextStatus && (
                    <Button
                      variant="primary"
                      size="md"
                      loading={updating === order.id}
                      onClick={() => updateStatus(order.id, nextStatus)}
                      className="w-full"
                    >
                      {NEXT_LABEL[order.status]}
                    </Button>
                  )}
                  {order.status === "PENDING" && (
                    <button
                      onClick={() => updateStatus(order.id, "CANCELLED")}
                      className="w-full mt-2 text-xs text-red-500 hover:underline"
                    >
                      Cancel order
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
