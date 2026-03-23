import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().min(10, "Description must be at least 10 characters").max(300),
  cuisine: z.string().min(1),
  dietType: z.enum(["VEG", "NON_VEG", "EGG"]),
  price: z.number().positive("Price must be positive"),
  quantityAvailable: z.number().int().min(1).max(50),
  availableFrom: z.string().optional(),
  availableTill: z.string().optional(),
  photo: z.string().optional(),
  isAvailableToday: z.boolean().default(true),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cuisine = searchParams.get("cuisine");
  const dietType = searchParams.get("dietType");
  const city = searchParams.get("city");
  const chefId = searchParams.get("chefId");
  const all = searchParams.get("all") === "true";

  const where: Record<string, unknown> = {};

  if (!all) {
    where.isAvailableToday = true;
    // Only show dishes that still have stock
    // We'll filter in JS since SQLite doesn't support column comparisons easily
  }

  if (cuisine) where.cuisine = cuisine;
  if (dietType) where.dietType = dietType;
  if (chefId) where.chefId = chefId;
  if (city) {
    where.chef = { city };
  }

  const dishes = await prisma.dish.findMany({
    where,
    include: {
      chef: {
        select: { id: true, name: true, profilePhoto: true, city: true, fssaiNumber: true },
      },
      reviews: { select: { rating: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Filter available stock
  const filtered = all
    ? dishes
    : dishes.filter((d) => d.quantityAvailable > d.quantityOrdered);

  const withRating = filtered.map((d) => ({
    ...d,
    avgRating: d.reviews.length
      ? d.reviews.reduce((a, r) => a + r.rating, 0) / d.reviews.length
      : null,
    reviewCount: d.reviews.length,
    reviews: undefined,
  }));

  return NextResponse.json({ success: true, data: withRating });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "CHEF") {
    return NextResponse.json({ success: false, error: "Chefs only" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const dish = await prisma.dish.create({
      data: { ...parsed.data, chefId: session.user.id },
    });

    return NextResponse.json({ success: true, data: dish }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/dishes]", err);
    return NextResponse.json({ success: false, error: "Failed to create dish" }, { status: 500 });
  }
}
