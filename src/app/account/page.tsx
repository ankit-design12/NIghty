import React from "react";
import { getSession } from "@/lib/auth";
import { StorefrontShell } from "@/components/StorefrontShell";
import { AccountClient } from "@/components/AccountClient";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getSession();
  return (
    <StorefrontShell>
      <AccountClient initialSession={session} />
    </StorefrontShell>
  );
}
