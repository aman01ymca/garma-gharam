import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY"],
  READY: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const schema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"]),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session || session.user.role !== "CHEF") {
    return NextResponse.json({ success: false, error: "Chefs only" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: "Invalid status" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { orderItems: { include: { dish: true } } },
  });

  if (!order) return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });

  // Verify this chef owns a dish in this order
  const owns = order.orderItems.some((oi) => oi.dish.chefId === session.user.id);
  if (!owns) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });

  const { status } = parsed.data;
  const allowed = VALID_TRANSITIONS[order.status] || [];
  if (!allowed.includes(status)) {
    return NextResponse.json(
      { success: false, error: `Cannot transition from ${order.status} to ${status}` },
      { status: 400 }
    );
  }

  const updated = await prisma.order.update({
    where: { id: params.id },
    data: {
      status,
      ...(status === "DELIVERED" ? { paymentStatus: "PAID" } : {}),
    },
  });

  return NextResponse.json({ success: true, data: updated });
}
