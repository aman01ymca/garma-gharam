"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Avatar } from "./Avatar";

interface NavbarProps {
  user?: {
    name: string;
    email: string;
    role: string;
    image?: string | null;
  } | null;
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    const handleScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  const transparent = isHome && !scrolled;

  const customerLinks = [
    { href: "/",        label: "Home" },
    { href: "/browse",  label: "Explore" },
    { href: "/orders",  label: "Orders" },
  ];

  const chefLinks = [
    { href: "/chef/dashboard", label: "Dashboard" },
    { href: "/chef/dishes",    label: "My Dishes" },
    { href: "/chef/orders",    label: "Orders" },
    { href: "/chef/earnings",  label: "Earnings" },
  ];

  const links = user?.role === "CHEF" ? chefLinks : customerLinks;

  return (
    <nav
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        transparent
          ? "bg-transparent border-b border-transparent"
          : "bg-emerald-950/60 backdrop-blur-xl border-b border-outline-variant/10 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.35)]"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center flex-shrink-0">
            <img
              src="/logo.svg"
              alt="Garma Gharam"
              className="h-12 w-auto"
            />
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium tracking-wide transition-all",
                  pathname === link.href
                    ? "text-sky-300 border-b-2 border-sky-300 rounded-none pb-1"
                    : "text-emerald-100/70 hover:text-emerald-100 hover:bg-emerald-800/40"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link href={user.role === "CHEF" ? "/chef/dashboard" : "/profile"}>
                  <Avatar name={user.name} photo={user.image} size="sm" />
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="hidden md:block text-sm text-emerald-100/50 hover:text-emerald-100 transition-colors"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-emerald-100/70 hover:text-emerald-100 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-semibold bg-gradient-to-br from-primary to-primary-container text-on-primary px-4 py-2 rounded-xl hover:opacity-90 transition-opacity shadow-lg"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      {user && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#041704] border-t border-outline-variant/20 z-50 flex shadow-[0_-10px_40px_rgba(0,0,0,0.5)] rounded-t-3xl">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-3 text-xs transition-colors",
                pathname === link.href
                  ? "text-primary"
                  : "text-on-surface-variant/50 hover:text-on-surface-variant"
              )}
            >
              <span className="font-label font-bold uppercase tracking-wider">{link.label.split(" ")[0]}</span>
            </Link>
          ))}
          <Link
            href="/profile"
            className={cn(
              "flex-1 flex flex-col items-center justify-center py-3 text-xs transition-colors",
              pathname === "/profile"
                ? "text-primary"
                : "text-on-surface-variant/50 hover:text-on-surface-variant"
            )}
          >
            <span className="font-label font-bold uppercase tracking-wider">Profile</span>
          </Link>
        </div>
      )}
    </nav>
  );
}
