import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const chefs = await prisma.user.findMany({
    where: { role: "CHEF" },
    select: {
      id: true, name: true, profilePhoto: true, bio: true,
      city: true, cuisines: true, fssaiNumber: true, isVerified: true, createdAt: true,
      dishes: {
        where: { isAvailableToday: true },
        select: { id: true },
      },
      reviews: { select: { rating: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const withStats = chefs.map((c) => ({
    ...c,
    activeDishCount: c.dishes.length,
    avgRating: c.reviews.length
      ? c.reviews.reduce((a, r) => a + r.rating, 0) / c.reviews.length
      : null,
    reviewCount: c.reviews.length,
    dishes: undefined,
    reviews: undefined,
  }));

  return NextResponse.json({ success: true, data: withStats });
}
