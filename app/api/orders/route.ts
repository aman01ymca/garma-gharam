import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { PLATFORM_FEE } from "@/lib/utils";

const orderSchema = z.object({
  items: z.array(z.object({
    dishId: z.string(),
    quantity: z.number().int().min(1),
  })),
  deliveryAddress: z.string().min(5),
  deliveryInstructions: z.string().optional(),
  paymentMethod: z.enum(["COD", "ONLINE"]).default("COD"),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ success: false, error: "Unauthorised" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  let where: Record<string, unknown> = {};

  if (session.user.role === "CUSTOMER") {
    where.customerId = session.user.id;
  } else if (session.user.role === "CHEF") {
    // Chef sees orders containing their dishes
    where.orderItems = { some: { dish: { chefId: session.user.id } } };
  }

  if (status) where.status = status;

  const orders = await prisma.order.findMany({
    where,
    include: {
      customer: { select: { id: true, name: true, phone: true } },
      orderItems: {
        include: {
          dish: { select: { id: true, title: true, photo: true, chefId: true, chef: { select: { name: true } } } },
        },
      },
      reviews: { select: { id: true, rating: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: orders });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "CUSTOMER") {
    return NextResponse.json({ success: false, error: "Customers only" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { items, deliveryAddress, deliveryInstructions, paymentMethod } = parsed.data;

    // Fetch all dishes
    const dishIds = items.map((i) => i.dishId);
    const dishes = await prisma.dish.findMany({ where: { id: { in: dishIds } } });

    // Validate stock
    for (const item of items) {
      const dish = dishes.find((d) => d.id === item.dishId);
      if (!dish) return NextResponse.json({ success: false, error: `Dish not found: ${item.dishId}` }, { status: 400 });
      if (!dish.isAvailableToday) return NextResponse.json({ success: false, error: `${dish.title} is not available today` }, { status: 400 });
      if (dish.quantityAvailable - dish.quantityOrdered < item.quantity) {
        return NextResponse.json({ success: false, error: `Not enough quantity for ${dish.title}` }, { status: 400 });
      }
    }

    // Calculate total
    const subtotal = items.reduce((sum, item) => {
      const dish = dishes.find((d) => d.id === item.dishId)!;
      return sum + dish.price * item.quantity;
    }, 0);

    const total = subtotal + PLATFORM_FEE;

    // Create order + items in a transaction
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          customerId: session.user.id,
          totalAmount: total,
          deliveryAddress,
          deliveryInstructions: deliveryInstructions || null,
          paymentMethod,
          status: "PENDING",
          paymentStatus: "PENDING",
          orderItems: {
            create: items.map((item) => {
              const dish = dishes.find((d) => d.id === item.dishId)!;
              return {
                dishId: item.dishId,
                quantity: item.quantity,
                priceAtOrder: dish.price,
              };
            }),
          },
        },
        include: { orderItems: true },
      });

      // Decrement quantities
      for (const item of items) {
        await tx.dish.update({
          where: { id: item.dishId },
          data: { quantityOrdered: { increment: item.quantity } },
        });
      }

      return newOrder;
    });

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/orders]", err);
    return NextResponse.json({ success: false, error: "Failed to place order" }, { status: 500 });
  }
}
