import React from "react";
import { StorefrontShell } from "@/components/StorefrontShell";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return (
    <StorefrontShell>
      <CheckoutClient />
    </StorefrontShell>
  );
}
