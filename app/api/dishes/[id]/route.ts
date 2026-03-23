import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const dish = await prisma.dish.findUnique({
    where: { id: params.id },
    include: {
      chef: {
        select: { id: true, name: true, profilePhoto: true, bio: true, city: true, fssaiNumber: true, cuisines: true, createdAt: true },
      },
      reviews: {
        include: { customer: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!dish) return NextResponse.json({ success: false, error: "Dish not found" }, { status: 404 });

  const avgRating = dish.reviews.length
    ? dish.reviews.reduce((a, r) => a + r.rating, 0) / dish.reviews.length
    : null;

  return NextResponse.json({ success: true, data: { ...dish, avgRating } });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session || session.user.role !== "CHEF") {
    return NextResponse.json({ success: false, error: "Chefs only" }, { status: 403 });
  }

  const dish = await prisma.dish.findUnique({ where: { id: params.id } });
  if (!dish || dish.chefId !== session.user.id) {
    return NextResponse.json({ success: false, error: "Not found or not yours" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const updated = await prisma.dish.update({ where: { id: params.id }, data: body });
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error("[PUT /api/dishes/[id]]", err);
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session || session.user.role !== "CHEF") {
    return NextResponse.json({ success: false, error: "Chefs only" }, { status: 403 });
  }

  const dish = await prisma.dish.findUnique({ where: { id: params.id } });
  if (!dish || dish.chefId !== session.user.id) {
    return NextResponse.json({ success: false, error: "Not found or not yours" }, { status: 404 });
  }

  await prisma.dish.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
