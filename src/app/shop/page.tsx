import React, { Suspense } from "react";
import type { Metadata } from "next";
import { listCategories, listProducts } from "@/lib/db";
import { StorefrontShell } from "@/components/StorefrontShell";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Collection",
  description:
    "Browse REMY women's nightwear across cotton nighties, linen nighties, rayon nighties, and kaftans.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const categories = await listCategories();
  const { products } = await listProducts({ status: "ACTIVE", limit: 250 });

  return (
    <StorefrontShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1380px] px-4 py-16 text-sm text-[#57534E]">
            Loading collection...
          </div>
        }
      >
        <ShopCatalogClient
          initialProducts={products}
          categories={categories}
          initialCategory={params.category || "all"}
          initialQuery={params.q || ""}
        />
      </Suspense>
    </StorefrontShell>
  );
}
