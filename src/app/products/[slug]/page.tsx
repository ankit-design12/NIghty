import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getProductBySlug,
  getRelatedProducts,
  getSiteSettings,
} from "@/lib/db";
import { StorefrontShell } from "@/components/StorefrontShell";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "ACTIVE") {
    notFound();
  }
  const related = await getRelatedProducts(product.id, product.categoryId, 4);
  const settings = await getSiteSettings();

  return (
    <StorefrontShell>
      <ProductDetailClient
        product={product}
        related={related}
        whatsappNumber={settings.whatsappNumber}
      />
    </StorefrontShell>
  );
}
