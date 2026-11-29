import React from "react";
import Link from "next/link";
import { StorefrontShell } from "@/components/StorefrontShell";

export default function NotFoundPage() {
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center space-y-5">
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#252421]/55">
          404 &middot; Page Not Found
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-light text-[#252421]">
          This page could not be found.
        </h1>
        <p className="text-sm text-[#252421]/70">
          Return to the REMY storefront to continue exploring our nightwear
          collections.
        </p>
        <div className="pt-3">
          <Link
            href="/"
            className="inline-block bg-[#252421] text-[#F9F7F3] px-8 py-3.5 text-[11px] uppercase tracking-[0.2em] hover:bg-[#252421] transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}
