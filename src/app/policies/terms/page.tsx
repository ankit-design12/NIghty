import React from "react";
import { StorefrontShell } from "@/components/StorefrontShell";

export const dynamic = "force-dynamic";

export default function TermsPolicyPage() {
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 sm:py-20 space-y-6">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#252421]/60">
          REMY Policies
        </p>
        <h1 className="font-serif text-4xl font-light text-[#252421]">
          Terms and Conditions
        </h1>
        <div className="bg-[#FFFFFF] border border-[#252421]/12 p-7 space-y-4 text-sm text-[#252421]/80 leading-relaxed">
          <p>
            These Terms and Conditions govern the use of the REMY storefront.
            Phase 1 placeholder listings are shown for structural and design
            preparation until final product details and photography are
            published.
          </p>
        </div>
      </div>
    </StorefrontShell>
  );
}
