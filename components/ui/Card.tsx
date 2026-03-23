import React from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}

export function Card({ children, className, padding = true }: CardProps) {
  return (
    <div
      className={cn(
        "bg-gg-card border border-gg-border rounded-card shadow-card",
        padding && "p-4",
        className
      )}
    >
      {children}
    </div>
  );
}
