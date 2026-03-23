import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const chef = await prisma.user.findUnique({
    where: { id: params.id, role: "CHEF" },
    select: {
      id: true, name: true, profilePhoto: true, bio: true,
      city: true, cuisines: true, fssaiNumber: true, isVerified: true, createdAt: true,
      dishes: {
        where: { isAvailableToday: true },
        include: { reviews: { select: { rating: true } } },
        orderBy: { createdAt: "desc" },
      },
      reviews: {
        include: { customer: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  if (!chef) return NextResponse.json({ success: false, error: "Chef not found" }, { status: 404 });

  const allReviews = chef.reviews;
  const avgRating = allReviews.length
    ? allReviews.reduce((a, r) => a + r.rating, 0) / allReviews.length
    : null;

  const dishesWithRating = chef.dishes.map((d) => ({
    ...d,
    avgRating: d.reviews.length ? d.reviews.reduce((a, r) => a + r.rating, 0) / d.reviews.length : null,
    reviewCount: d.reviews.length,
    reviews: undefined,
  }));

  return NextResponse.json({
    success: true,
    data: { ...chef, dishes: dishesWithRating, avgRating, reviewCount: allReviews.length },
  });
}
