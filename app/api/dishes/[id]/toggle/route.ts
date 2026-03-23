import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session || session.user.role !== "CHEF") {
    return NextResponse.json({ success: false, error: "Chefs only" }, { status: 403 });
  }

  const dish = await prisma.dish.findUnique({ where: { id: params.id } });
  if (!dish || dish.chefId !== session.user.id) {
    return NextResponse.json({ success: false, error: "Not found or not yours" }, { status: 404 });
  }

  const updated = await prisma.dish.update({
    where: { id: params.id },
    data: { isAvailableToday: !dish.isAvailableToday },
  });

  return NextResponse.json({ success: true, data: updated });
}
