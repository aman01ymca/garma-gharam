"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

interface StarRatingDisplayProps {
  rating: number;
  count?: number;
  size?: "sm" | "md" | "lg";
}

export function StarRatingDisplay({ rating, count, size = "sm" }: StarRatingDisplayProps) {
  const sizeMap = { sm: "w-3.5 h-3.5", md: "w-4 h-4", lg: "w-5 h-5" };
  const stars = [1, 2, 3, 4, 5];

  return (
    <span className="inline-flex items-center gap-1">
      <span className="flex items-center gap-0.5">
        {stars.map((s) => (
          <svg
            key={s}
            className={cn(
              sizeMap[size],
              s <= Math.round(rating) ? "text-yellow-400" : "text-gray-200"
            )}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </span>
      {count !== undefined && (
        <span className="text-xs text-gg-muted">({count})</span>
      )}
    </span>
  );
}

interface StarRatingInputProps {
  value: number;
  onChange: (rating: number) => void;
  size?: "md" | "lg";
}

export function StarRatingInput({ value, onChange, size = "lg" }: StarRatingInputProps) {
  const [hovered, setHovered] = useState(0);
  const sizeMap = { md: "w-6 h-6", lg: "w-8 h-8" };
  const stars = [1, 2, 3, 4, 5];

  return (
    <span className="inline-flex items-center gap-1">
      {stars.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          className="focus:outline-none"
        >
          <svg
            className={cn(
              sizeMap[size],
              "transition-colors",
              s <= (hovered || value) ? "text-yellow-400" : "text-gray-200"
            )}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
    </span>
  );
}
