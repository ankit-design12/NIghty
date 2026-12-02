import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { listCategories } from "@/lib/db";
import { StorefrontShell } from "@/components/StorefrontShell";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { MasonryGallery } from "@/components/motion/MasonryGallery";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Explore REMY nightwear collections: Cotton Nighties, Linen Nighties, Rayon Nighties, and Kaftans.",
};

function toShortRoute(slug: string): string {
  if (slug === "cotton-nighties") return "cotton";
  if (slug === "linen-nighties") return "linen";
  if (slug === "rayon-nighties") return "rayon";
  return slug;
}

export default async function CollectionsIndexPage() {
  const categories = await listCategories();

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-20">
        <div className="border-b border-[#252421]/12 pb-10 max-w-2xl space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#B66D59]">
            REMY Collections
          </p>
          <h1 className="remy-section-title text-[#252421]">
            Four Expressions of{" "}
            <span className="italic text-[#B66D59]">Comfort</span>
          </h1>
          <p className="text-base sm:text-lg text-[#57534E] leading-relaxed">
            Each REMY collection carries its own fabric sensibility while
            sharing one calm, wearable everyday aesthetic.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
          {categories.map((cat, idx) => (
            <ScrollReveal key={cat.id} delayMs={idx * 70}>
              <Link
                href={`/collections/${toShortRoute(cat.slug)}`}
                className="group block bg-[#FFFFFF] p-6 border border-[#252421]/15 hover:border-[#252421] transition-colors"
              >
                <MediaPlaceholder
                  imageUrl={cat.imageUrl}
                  alt={cat.name}
                  categoryLabel={`0${idx + 1} · ${cat.shortLabel}`}
                  placeholderTitle={cat.name}
                  placeholderNote="Collection Cover"
                  theme={cat.placeholderTheme}
                  aspectClass="aspect-[4/3]"
                  fit="contain"
                />
                <div className="pt-5 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="remy-collection-title text-[#252421] group-hover:text-[#B66D59] transition-colors">
                      {cat.name}
                    </h2>
                    <p className="mt-1.5 text-sm sm:text-base text-[#252421]/80 max-w-md">
                      {cat.description}
                    </p>
                  </div>
                  <span className="h-11 w-11 rounded-full border border-[#252421]/25 bg-[#F9F7F3] text-[#252421] flex items-center justify-center shrink-0 group-hover:bg-[#252421] group-hover:text-[#FFFFFF] group-hover:border-[#252421] transition-colors">
                    <ArrowRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        <div className="pt-8 border-t border-[#252421]/10 space-y-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#747C61]">
              REMY Lookbook
            </p>
            <h2 className="mt-2 remy-collection-title text-[#252421]">
              Editorial Masonry Archive
            </h2>
          </div>

          <MasonryGallery
            tiles={categories.map((cat, idx) => ({
              id: `masonry-${cat.id}`,
              imageUrl: cat.imageUrl,
              categoryLabel: cat.shortLabel,
              title: cat.name,
              note: "Lookbook Slot",
              theme: cat.placeholderTheme,
              aspectClass: idx % 2 === 0 ? "aspect-[3/4]" : "aspect-[4/5]",
            }))}
          />
        </div>
      </div>
    </StorefrontShell>
  );
}
