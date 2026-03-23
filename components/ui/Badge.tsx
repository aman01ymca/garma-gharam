import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "veg" | "non-veg" | "egg" | "fresh" | "verified" | "qty" | "sky" | "green" | "yellow" | "red";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  veg: "bg-gg-green-tint text-gg-green",
  "non-veg": "bg-red-50 text-red-700",
  egg: "bg-yellow-50 text-yellow-700",
  fresh: "bg-gg-sky-tint text-gg-sky",
  verified: "bg-gg-green-tint text-gg-green",
  qty: "bg-gg-sky-tint text-gg-sky",
  sky: "bg-gg-sky-tint text-gg-sky",
  green: "bg-gg-green-tint text-gg-green",
  yellow: "bg-yellow-50 text-yellow-700",
  red: "bg-red-50 text-red-700",
};

export function Badge({ variant = "sky", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function DietBadge({ type }: { type: "VEG" | "NON_VEG" | "EGG" }) {
  const map = {
    VEG: { variant: "veg" as const, label: "Veg", dot: "bg-gg-green-forest" },
    NON_VEG: { variant: "non-veg" as const, label: "Non-Veg", dot: "bg-red-600" },
    EGG: { variant: "egg" as const, label: "Egg", dot: "bg-yellow-500" },
  };
  const { variant, label, dot } = map[type];
  return (
    <Badge variant={variant}>
      <span className={`w-2 h-2 rounded-full ${dot}`} />
      {label}
    </Badge>
  );
}
