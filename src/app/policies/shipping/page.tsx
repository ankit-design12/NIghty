import React from "react";
import { StorefrontShell } from "@/components/StorefrontShell";

export const dynamic = "force-dynamic";

export default function ShippingPolicyPage() {
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 sm:py-20 space-y-6">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#252421]/60">
          REMY Policies
        </p>
        <h1 className="font-serif text-4xl font-light text-[#252421]">
          Shipping Policy
        </h1>
        <div className="bg-[#FFFFFF] border border-[#252421]/12 p-7 space-y-4 text-sm text-[#252421]/80 leading-relaxed">
          <p>
            This page serves as the Phase 1 template for REMY&apos;s shipping
            and dispatch terms. Exact dispatch timelines, courier partners, and
            shipping fee thresholds will be published here prior to store launch.
          </p>
          <p>
            Orders placed through REMY require a complete Indian delivery
            address and valid PIN code so dispatch tracking can be shared with
            the customer.
          </p>
        </div>
      </div>
    </StorefrontShell>
  );
}
