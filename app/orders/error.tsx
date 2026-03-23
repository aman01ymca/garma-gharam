"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function OrdersError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Orders Error]", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#041704] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">📦</div>
        <h2 className="font-headline text-3xl font-bold text-[#cfeac8] mb-3">
          Couldn&apos;t load orders
        </h2>
        <p className="text-[#bfcab7] mb-8 text-sm leading-relaxed">
          {error.message || "Something went wrong while fetching your orders."}
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={reset}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-br from-[#89d0ed] to-[#005d75] text-[#041704] font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            Try again
          </button>
          <Link
            href="/browse"
            className="px-5 py-2.5 rounded-xl border border-[#404a3b] text-[#cfeac8] font-semibold text-sm hover:bg-[#0b200b] transition-colors"
          >
            Browse dishes
          </Link>
        </div>
      </div>
    </div>
  );
}
