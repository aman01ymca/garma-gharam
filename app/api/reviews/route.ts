import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  orderId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(200).optional(),
  dishId: z.string(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "CUSTOMER") {
    return NextResponse.json({ success: false, error: "Customers only" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { orderId, rating, comment, dishId } = parsed.data;

    // Verify order belongs to customer and is delivered
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { orderItems: true },
    });

    if (!order || order.customerId !== session.user.id) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }
    if (order.status !== "DELIVERED") {
      return NextResponse.json({ success: false, error: "Order must be delivered before reviewing" }, { status: 400 });
    }

    // Check if already reviewed this dish for this order
    const existing = await prisma.review.findFirst({
      where: { orderId, dishId, customerId: session.user.id },
    });
    if (existing) {
      return NextResponse.json({ success: false, error: "You have already reviewed this dish" }, { status: 409 });
    }

    const review = await prisma.review.create({
      data: {
        rating,
        comment: comment || null,
        customerId: session.user.id,
        dishId,
        orderId,
      },
    });

    return NextResponse.json({ success: true, data: review }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/reviews]", err);
    return NextResponse.json({ success: false, error: "Failed to submit review" }, { status: 500 });
  }
}
