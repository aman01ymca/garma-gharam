import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ success: false, error: "Unauthorised" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true, name: true, email: true, phone: true,
      address: true, city: true, pincode: true, role: true,
      profilePhoto: true, bio: true, cuisines: true,
      fssaiNumber: true, deliveryRadius: true, isVerified: true, createdAt: true,
    },
  });

  return NextResponse.json({ success: true, data: user });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ success: false, error: "Unauthorised" }, { status: 401 });

  try {
    const body = await req.json();
    const allowed = ["name", "phone", "address", "city", "pincode", "profilePhoto", "bio", "cuisines", "fssaiNumber", "deliveryRadius"];
    const data: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body) data[key] = body[key];
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data,
      select: { id: true, name: true, email: true, profilePhoto: true, role: true },
    });

    return NextResponse.json({ success: true, data: user });
  } catch (err) {
    console.error("[PATCH /api/users/me]", err);
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}
