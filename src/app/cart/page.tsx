import React from "react";
import { StorefrontShell } from "@/components/StorefrontShell";
import CartPageClient from "@/components/CartPageClient";

export const dynamic = "force-dynamic";

export default function CartPage() {
  return (
    <StorefrontShell>
      <CartPageClient />
    </StorefrontShell>
  );
}
