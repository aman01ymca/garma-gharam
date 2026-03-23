import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session) return NextResponse.json({ success: false, error: "Unauthorised" }, { status: 401 });

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      customer: { select: { id: true, name: true, phone: true } },
      orderItems: {
        include: {
          dish: {
            select: {
              id: true, title: true, photo: true, dietType: true,
              chef: { select: { id: true, name: true, profilePhoto: true } },
            },
          },
        },
      },
      reviews: { select: { id: true, rating: true, comment: true, dishId: true } },
    },
  });

  if (!order) return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });

  // Access control
  const isCustomer = order.customerId === session.user.id;
  const isChef = session.user.role === "CHEF" &&
    order.orderItems.some((oi) => oi.dish.chef.id === session.user.id);

  if (!isCustomer && !isChef) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ success: true, data: order });
}
