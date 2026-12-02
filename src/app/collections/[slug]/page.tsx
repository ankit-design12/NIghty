import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getCategoryBySlug, listCategories, listProducts } from "@/lib/db";
import { StorefrontShell } from "@/components/StorefrontShell";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";

export const dynamic = "force-dynamic";

const SLUG_ALIASES: Record<string, string> = {
  cotton: "cotton-nighties",
  linen: "linen-nighties",
  rayon: "rayon-nighties",
  kaftan: "kaftans",
};

const COLLECTION_IDENTITY: Record<
  string,
  {
    eyebrow: string;
    editorialNote: string;
    bannerBg: string;
  }
> = {
  "cotton-nighties": {
    eyebrow: "Collection 01 · Breathable Everyday",
    editorialNote:
      "Designed for everyday ease with soft, breathable cotton proportions made for warm nights and unhurried mornings.",
    bannerBg: "bg-[#FFFFFF]",
  },
  "linen-nighties": {
    eyebrow: "Collection 02 · Relaxed Structure",
    editorialNote:
      "Calm, airy silhouettes with an understated drape that feels effortless across seasons.",
    bannerBg: "bg-[#747C61]/14",
  },
  "rayon-nighties": {
    eyebrow: "Collection 03 · Fluid Movement",
    editorialNote:
      "Softly draping everyday styles focused on gentle movement and relaxed feminine lines.",
    bannerBg: "bg-[#E7D0CA]/35",
  },
  kaftans: {
    eyebrow: "Collection 04 · Signature Silhouette",
    editorialNote:
      "Generous, easy-to-wear proportions crafted for effortless comfort at home without compromising personal style.",
    bannerBg: "bg-[#FFFFFF]",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolvedSlug = SLUG_ALIASES[slug] || slug;
  const category = await getCategoryBySlug(resolvedSlug);
  if (!category) return { title: "Collection Not Found" };
  return {
    title: category.name,
    description: category.description,
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resolvedSlug = SLUG_ALIASES[slug] || slug;
  const category = await getCategoryBySlug(resolvedSlug);
  if (!category) {
    notFound();
  }

  const categories = await listCategories();
  const { products } = await listProducts({ status: "ACTIVE", limit: 250 });
  const identity = COLLECTION_IDENTITY[category.slug] || {
    eyebrow: "REMY Collection",
    editorialNote: category.description,
    bannerBg: "bg-[#FFFFFF]",
  };

  return (
    <StorefrontShell>
      {/* Collection Editorial Header */}
      <section
        className={`${identity.bannerBg} text-[#252421] border-b border-[#252421]/10`}
      >
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#57534E]">
                <Link href="/collections" className="hover:text-[#252421]">
                  Collections
                </Link>
                <span>/</span>
                <span className="text-[#252421]">{category.shortLabel}</span>
              </div>
              <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#B66D59]">
                {identity.eyebrow}
              </p>
              <h1 className="remy-section-title text-[#252421]">
                {category.name}
              </h1>
              <p className="text-base sm:text-lg text-[#252421]/80 leading-relaxed max-w-xl">
                {identity.editorialNote}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="max-w-sm lg:ml-auto border border-[#252421]/10">
                <MediaPlaceholder
                  imageUrl={category.imageUrl}
                  alt={category.name}
                  categoryLabel={category.shortLabel}
                  placeholderTitle={category.name}
                  placeholderNote="Collection Slot"
                  theme={category.placeholderTheme}
                  aspectClass="aspect-[4/3]"
                  fit="contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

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
          initialCategory={category.slug}
          hideHeader
        />
      </Suspense>
    </StorefrontShell>
  );
}
