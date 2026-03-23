import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // Chef-only routes
  if (pathname.startsWith("/chef/") && !pathname.startsWith("/chef/[id]")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login?callbackUrl=" + pathname, req.url));
    }
    if (session.user.role !== "CHEF") {
      return NextResponse.redirect(new URL("/browse", req.url));
    }
  }

  // Customer protected routes
  const customerRoutes = ["/orders", "/cart", "/profile", "/review"];
  if (customerRoutes.some((r) => pathname.startsWith(r))) {
    if (!session) {
      return NextResponse.redirect(new URL("/login?callbackUrl=" + pathname, req.url));
    }
  }

  // Redirect already-logged-in users away from auth pages
  if ((pathname === "/login" || pathname === "/register") && session) {
    const dest = session.user.role === "CHEF" ? "/chef/dashboard" : "/browse";
    return NextResponse.redirect(new URL(dest, req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/chef/:path*",
    "/orders/:path*",
    "/cart",
    "/profile",
    "/review/:path*",
    "/login",
    "/register",
  ],
};
