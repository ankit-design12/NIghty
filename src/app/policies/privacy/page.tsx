import React from "react";
import { StorefrontShell } from "@/components/StorefrontShell";

export const dynamic = "force-dynamic";

export default function PrivacyPolicyPage() {
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 sm:py-20 space-y-6">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#252421]/60">
          REMY Policies
        </p>
        <h1 className="font-serif text-4xl font-light text-[#252421]">
          Privacy Policy
        </h1>
        <div className="bg-[#FFFFFF] border border-[#252421]/12 p-7 space-y-4 text-sm text-[#252421]/80 leading-relaxed">
          <p>
            REMY collects customer contact and shipping details strictly to
            process orders, provide customer support, and manage optional
            newsletter subscriptions.
          </p>
          <p>
            Passwords are stored using cryptographic hashing, and payment
            processing is designed to integrate directly with Razorpay without
            storing raw card details on REMY servers.
          </p>
        </div>
      </div>
    </StorefrontShell>
  );
}
