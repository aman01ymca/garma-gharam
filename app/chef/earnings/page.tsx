"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { Card } from "@/components/ui/Card";
import { formatPrice, formatDate, COMMISSION_RATE } from "@/lib/utils";
import { useSession } from "next-auth/react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

type Order = {
  id: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  customer: { name: string };
  orderItems: { dish: { chefId: string }; quantity: number; priceAtOrder: number }[];
};

function getMonthLabel(date: Date) {
  return date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

export default function ChefEarningsPage() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((json) => { if (json.success) setOrders(json.data); })
      .finally(() => setLoading(false));
  }, []);

  const chefId = (session?.user as { id?: string })?.id;
  const delivered = orders.filter((o) => o.status === "DELIVERED");

  const getChefNet = (order: Order) => {
    if (!chefId) return 0;
    const chefItems = order.orderItems.filter((oi) => oi.dish.chefId === chefId);
    const gross = chefItems.reduce((s, oi) => s + oi.priceAtOrder * oi.quantity, 0);
    return gross * (1 - COMMISSION_RATE);
  };

  const totalEarned = delivered.reduce((s, o) => s + getChefNet(o), 0);
  const thisMonthStart = new Date(); thisMonthStart.setDate(1); thisMonthStart.setHours(0, 0, 0, 0);
  const monthEarned = delivered.filter((o) => new Date(o.createdAt) >= thisMonthStart).reduce((s, o) => s + getChefNet(o), 0);

  // Monthly chart data — last 6 months
  const chartData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i));
    const label = getMonthLabel(d);
    const amount = delivered.filter((o) => {
      const od = new Date(o.createdAt);
      return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
    }).reduce((s, o) => s + getChefNet(o), 0);
    return { label, amount };
  });

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: "CHEF", image: session.user.image } : null} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 w-full">
        <h1 className="text-2xl font-bold text-gg-ink mb-6">Earnings</h1>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Earned", value: formatPrice(totalEarned), icon: "💰" },
            { label: "This Month", value: formatPrice(monthEarned), icon: "📅" },
            { label: "Completed Orders", value: delivered.length, icon: "✅" },
          ].map((s) => (
            <Card key={s.label} className="text-center">
              <div className="text-2xl mb-2">{s.icon}</div>
              <p className="text-xl font-bold text-gg-ink">{s.value}</p>
              <p className="text-xs text-gg-muted mt-1">{s.label}</p>
            </Card>
          ))}
        </div>

        {/* Chart */}
        <Card className="mb-6">
          <h2 className="font-semibold text-gg-ink mb-4">Monthly Earnings (Last 6 Months)</h2>
          {loading ? (
            <div className="h-48 flex items-center justify-center text-gg-muted text-sm">Loading chart…</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip formatter={(val) => [formatPrice(Number(val)), "Net earnings"]} cursor={{ fill: "#E0F4FE" }} />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={i === 5 ? "#0EA5E9" : "#7DD3FC"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Orders table */}
        <Card>
          <h2 className="font-semibold text-gg-ink mb-4">Payout Breakdown</h2>
          <div className="text-xs text-gg-muted mb-4 bg-gg-sky-tint px-3 py-2 rounded">
            Platform commission: {COMMISSION_RATE * 100}% · Your net = gross × {(1 - COMMISSION_RATE) * 100}%
          </div>

          {delivered.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-2xl mb-2">📊</p>
              <p className="text-gg-muted text-sm">Completed orders will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gg-muted border-b border-gg-border">
                    <th className="pb-2 font-medium">Date</th>
                    <th className="pb-2 font-medium">Customer</th>
                    <th className="pb-2 font-medium text-right">Order Total</th>
                    <th className="pb-2 font-medium text-right">Commission</th>
                    <th className="pb-2 font-medium text-right">You Earn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gg-border">
                  {delivered.map((order) => {
                    const chefItems = chefId ? order.orderItems.filter((oi) => oi.dish.chefId === chefId) : order.orderItems;
                    const gross = chefItems.reduce((s, oi) => s + oi.priceAtOrder * oi.quantity, 0);
                    const commission = gross * COMMISSION_RATE;
                    const net = gross - commission;
                    return (
                      <tr key={order.id} className="hover:bg-gg-bg">
                        <td className="py-2.5 text-gg-muted">{formatDate(order.createdAt)}</td>
                        <td className="py-2.5 text-gg-ink">{order.customer.name}</td>
                        <td className="py-2.5 text-right text-gg-muted">{formatPrice(gross)}</td>
                        <td className="py-2.5 text-right text-red-500">-{formatPrice(commission)}</td>
                        <td className="py-2.5 text-right font-semibold text-gg-green">{formatPrice(net)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
