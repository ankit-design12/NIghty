import React from "react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { CheckoutClient } from "@/components/CheckoutClient";
import { getRazorpayConfigStatus } from "@/lib/payments/razorpay";

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  const razorpay = getRazorpayConfigStatus();

  return (
    <StorefrontShell>
      <CheckoutClient razorpayConfigured={razorpay.configured} />
    </StorefrontShell>
  );
}
