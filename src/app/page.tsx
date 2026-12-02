import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSiteSettings, listCategories, listProducts } from "@/lib/db";
import { StorefrontShell } from "@/components/StorefrontShell";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { EditorialArtFrame } from "@/components/EditorialArtFrame";
import { ProductCard } from "@/components/ProductCard";
import { NewsletterSection } from "@/components/NewsletterSection";
import { SplitText } from "@/components/motion/SplitText";
import { ScrollVelocity } from "@/components/motion/ScrollVelocity";
import { ScrollExpand } from "@/components/motion/ScrollExpand";
import { FadeContent, ScrollReveal } from "@/components/motion/ScrollReveal";

export const dynamic = "force-dynamic";

function getCollectionRouteSlug(categorySlug: string): string {
  if (categorySlug === "cotton-nighties") return "cotton";
  if (categorySlug === "linen-nighties") return "linen";
  if (categorySlug === "rayon-nighties") return "rayon";
  return categorySlug;
}

export default async function HomePage() {
  const settings = await getSiteSettings();
  const categories = (await listCategories()).slice(0, 4);

  const cottonCat =
    categories.find((c) => c.slug.includes("cotton")) || categories[0];
  const linenCat =
    categories.find((c) => c.slug.includes("linen")) || categories[1];
  const rayonCat =
    categories.find((c) => c.slug.includes("rayon")) || categories[2];
  const kaftanCat =
    categories.find((c) => c.slug.includes("kaftan")) || categories[3];

  const { products: featuredProducts } = await listProducts({
    featuredOnly: true,
    status: "ACTIVE",
    limit: 4,
  });
  const displayFeatured =
    featuredProducts.length > 0
      ? featuredProducts
      : (await listProducts({ status: "ACTIVE", limit: 4 })).products;

  const isDefaultHeadline = settings.heroHeadline === "Comfort, Reimagined.";

  return (
    <StorefrontShell>
      {/* SECTION 1: TYPOGRAPHY-LED EDITORIAL HERO (76-96px Instrument Serif + Asymmetric Campaign Composition) */}
      <section className="bg-[#F9F7F3] border-b border-[#252421]/10">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 pt-10 pb-16 sm:py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-end">
            {/* Commanding Typographic Focal Point */}
            <div className="lg:col-span-6 space-y-6 sm:space-y-8">
              <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#B66D59]">
                REMY &middot; Women&apos;s Everyday Nightwear
              </p>

              {isDefaultHeadline ? (
                <h1 className="remy-hero-title text-[#252421]">
                  Comfort,{" "}
                  <span className="block italic text-[#B66D59]">
                    Reimagined.
                  </span>
                </h1>
              ) : (
                <SplitText
                  as="h1"
                  text={settings.heroHeadline}
                  className="remy-hero-title text-[#252421]"
                />
              )}

              <p className="text-base sm:text-lg text-[#252421]/80 leading-relaxed max-w-md">
                {settings.heroSubtext}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-3 bg-[#252421] text-[#FFFFFF] px-8 py-4 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#B66D59] transition-colors"
                >
                  {settings.heroCtaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#collections"
                  className="inline-flex items-center border border-[#252421] bg-[#FFFFFF] px-7 py-4 text-xs uppercase tracking-[0.16em] font-medium text-[#252421] hover:bg-[#E7D0CA]/40 transition-colors"
                >
                  Explore Collections
                </a>
              </div>
            </div>

            {/* Asymmetric Campaign Lookbook Block (No flower or oval graphics) */}
            <div className="lg:col-span-6">
              <FadeContent delayMs={80}>
                <EditorialArtFrame variant="hero" />
              </FadeContent>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ASYMMETRIC EDITORIAL COLLECTIONS (Cotton, Linen, Rayon, Kaftans) */}
      <section id="collections" className="py-20 sm:py-28 bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 sm:mb-16">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#747C61]">
                Collections
              </p>
              <h2 className="mt-3 remy-section-title text-[#252421]">
                Four fabrics, <span className="italic">each with ease.</span>
              </h2>
            </div>
            <Link
              href="/collections"
              className="text-sm font-medium text-[#252421] border-b border-[#252421] pb-1 hover:text-[#B66D59] hover:border-[#B66D59] transition-colors self-start md:self-auto"
            >
              View All Collections
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* 01 COTTON — Wide Featured Collection */}
            {cottonCat && (
              <div className="md:col-span-7">
                <ScrollReveal>
                  <Link
                    href={`/collections/${getCollectionRouteSlug(cottonCat.slug)}`}
                    className="group block bg-[#F9F7F3] border border-[#252421]/15 hover:border-[#252421] p-5 sm:p-6 transition-colors"
                  >
                    <MediaPlaceholder
                      imageUrl={cottonCat.imageUrl}
                      alt={cottonCat.name}
                      categoryLabel="01 · Cotton"
                      placeholderTitle="Cotton Nighties"
                      placeholderNote="Breathable"
                      theme="cotton"
                      aspectClass="aspect-[16/11]"
                      fit="contain"
                    />
                    <div className="pt-5 flex items-center justify-between gap-4">
                      <div>
                        <h3 className="remy-collection-title text-[#252421] group-hover:text-[#B66D59] transition-colors">
                          {cottonCat.name}
                        </h3>
                        <p className="mt-1.5 text-sm sm:text-base text-[#252421]/80 max-w-md">
                          {cottonCat.description}
                        </p>
                      </div>
                      <span className="h-11 w-11 rounded-full border border-[#252421]/25 bg-[#FFFFFF] text-[#252421] flex items-center justify-center shrink-0 group-hover:bg-[#252421] group-hover:text-[#FFFFFF] group-hover:border-[#252421] transition-colors">
                        <ArrowRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </Link>
                </ScrollReveal>
              </div>
            )}

            {/* 02 LINEN — Tall Portrait Right */}
            {linenCat && (
              <div className="md:col-span-5 md:mt-12">
                <ScrollReveal delayMs={80}>
                  <Link
                    href={`/collections/${getCollectionRouteSlug(linenCat.slug)}`}
                    className="group block bg-[#EAECE4] border border-[#747C61]/40 hover:border-[#252421] p-5 sm:p-6 transition-colors"
                  >
                    <MediaPlaceholder
                      imageUrl={linenCat.imageUrl}
                      alt={linenCat.name}
                      categoryLabel="02 · Linen"
                      placeholderTitle="Linen Nighties"
                      placeholderNote="Relaxed"
                      theme="linen"
                      aspectClass="aspect-[4/5]"
                      fit="contain"
                    />
                    <div className="pt-5 flex items-center justify-between gap-4">
                      <div>
                        <h3 className="remy-collection-title text-[#252421] group-hover:text-[#B66D59] transition-colors">
                          {linenCat.name}
                        </h3>
                        <p className="mt-1.5 text-sm sm:text-base text-[#252421]/80">
                          {linenCat.description}
                        </p>
                      </div>
                      <span className="h-11 w-11 rounded-full border border-[#252421]/25 bg-[#FFFFFF] text-[#252421] flex items-center justify-center shrink-0 group-hover:bg-[#252421] group-hover:text-[#FFFFFF] group-hover:border-[#252421] transition-colors">
                        <ArrowRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </Link>
                </ScrollReveal>
              </div>
            )}

            {/* 03 RAYON — Solid Soft Rose Editorial Block */}
            {rayonCat && (
              <div className="md:col-span-5">
                <ScrollReveal>
                  <Link
                    href={`/collections/${getCollectionRouteSlug(rayonCat.slug)}`}
                    className="group block bg-[#F3E2DE] border border-[#B66D59]/35 hover:border-[#252421] p-5 sm:p-7 transition-colors"
                  >
                    <MediaPlaceholder
                      imageUrl={rayonCat.imageUrl}
                      alt={rayonCat.name}
                      categoryLabel="03 · Rayon"
                      placeholderTitle="Rayon Nighties"
                      placeholderNote="Fluid Drape"
                      theme="rayon"
                      aspectClass="aspect-[4/3.6]"
                      fit="contain"
                    />
                    <div className="pt-5 flex items-center justify-between gap-4">
                      <div>
                        <h3 className="remy-collection-title text-[#252421] group-hover:text-[#B66D59] transition-colors">
                          {rayonCat.name}
                        </h3>
                        <p className="mt-1.5 text-sm sm:text-base text-[#252421]/80">
                          {rayonCat.description}
                        </p>
                      </div>
                      <span className="h-11 w-11 rounded-full border border-[#252421]/25 bg-[#FFFFFF] text-[#252421] flex items-center justify-center shrink-0 group-hover:bg-[#252421] group-hover:text-[#FFFFFF] group-hover:border-[#252421] transition-colors">
                        <ArrowRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </Link>
                </ScrollReveal>
              </div>
            )}

            {/* 04 KAFTANS — Wide Olive/Porcelain Contrast Feature */}
            {kaftanCat && (
              <div className="md:col-span-7 md:mt-8">
                <ScrollReveal delayMs={80}>
                  <Link
                    href={`/collections/${getCollectionRouteSlug(kaftanCat.slug)}`}
                    className="group grid grid-cols-1 sm:grid-cols-12 bg-[#EFE8DF] border border-[#252421]/18 hover:border-[#252421] overflow-hidden items-center transition-colors"
                  >
                    <div className="sm:col-span-6 p-7 sm:p-9 space-y-4">
                      <span className="text-xs uppercase tracking-[0.16em] font-semibold text-[#747C61]">
                        04 &middot; Signature Silhouette
                      </span>
                      <h3 className="remy-collection-title text-[#252421]">
                        {kaftanCat.name}
                      </h3>
                      <p className="text-sm sm:text-base text-[#252421]/80 leading-relaxed">
                        {kaftanCat.description}
                      </p>
                      <span className="inline-flex items-center gap-3 text-xs uppercase tracking-[0.16em] font-semibold text-[#252421] bg-[#FFFFFF] border border-[#252421]/25 px-5 py-3 group-hover:bg-[#252421] group-hover:text-[#FFFFFF] group-hover:border-[#252421] transition-colors">
                        Explore Kaftans
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                    <div className="sm:col-span-6">
                      <MediaPlaceholder
                        imageUrl={kaftanCat.imageUrl}
                        alt={kaftanCat.name}
                        categoryLabel="Kaftans"
                        placeholderTitle="Kaftans"
                        theme="kaftan"
                        aspectClass="aspect-[4/4.2]"
                        fit="contain"
                      />
                    </div>
                  </Link>
                </ScrollReveal>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 3: BRAND STATEMENT (SCROLL VELOCITY) */}
      <section className="bg-[#E7D0CA]/35 border-y border-[#252421]/10 py-8 sm:py-12">
        <ScrollVelocity
          items={[
            "Made for the moments when you choose comfort.",
            "Everyday comfort deserves beautiful design.",
          ]}
          baseVelocity={0.42}
          className="text-[#252421]"
        />
      </section>

      {/* SECTION 4: FEATURED PRODUCTS */}
      <section className="py-20 sm:py-28 bg-[#F9F7F3]">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-14">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#B66D59]">
                Featured Selection
              </p>
              <h2 className="mt-2.5 remy-section-title text-[#252421]">
                Curated Nightwear
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-sm font-medium text-[#252421] border-b border-[#252421] pb-1 hover:text-[#B66D59] hover:border-[#B66D59] self-start sm:self-auto"
            >
              Shop All Pieces
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
            {displayFeatured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: EDITORIAL EXPAND SECTION */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] border-y border-[#252421]/10">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
          <ScrollExpand>
            <EditorialArtFrame variant="expand" />
          </ScrollExpand>
        </div>
      </section>

      {/* SECTION 6: BRAND STORY */}
      <section className="py-20 sm:py-28 bg-[#F9F7F3]">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <EditorialArtFrame variant="story" />
            </div>

            <div className="lg:col-span-7 space-y-6 bg-[#FFFFFF] p-8 sm:p-12 lg:p-14 border border-[#252421]/10">
              <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#747C61]">
                Brand Story
              </p>
              <h2 className="remy-section-title text-[#252421]">
                {settings.brandIntroTitle}
              </h2>
              <p className="text-base sm:text-lg text-[#252421]/80 leading-relaxed max-w-xl">
                {settings.brandIntroBody}
              </p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-3 bg-[#252421] text-[#FFFFFF] px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#B66D59] transition-colors"
                >
                  Read Our Story
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: WHY REMY */}
      <section className="py-20 sm:py-24 bg-[#FFFFFF] border-t border-[#252421]/10">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
          <div className="max-w-2xl mb-14">
            <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#B66D59]">
              Why REMY
            </p>
            <h2 className="mt-2.5 remy-section-title text-[#252421]">
              Designed around how you unwind.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                num: "01",
                title: "Everyday Comfort",
                body: "Relaxed silhouettes focused on ease of movement from evening wind-down through slow mornings.",
              },
              {
                num: "02",
                title: "Thoughtful Designs",
                body: "Balanced proportions across nighties and kaftans made to feel refined yet effortless.",
              },
              {
                num: "03",
                title: "Appealing Colours",
                body: "A cohesive visual sensibility combining calm, approachable colourways and wearable tones.",
              },
              {
                num: "04",
                title: "Easy Styling",
                body: "Nightwear and lounge pieces you feel put-together wearing at home without effort.",
              },
            ].map((item) => (
              <div
                key={item.num}
                className="border-t border-[#252421]/15 pt-6 space-y-3"
              >
                <span className="inline-block bg-[#747C61]/18 px-3 py-1 text-xs uppercase tracking-[0.14em] font-medium text-[#252421]">
                  {item.num}
                </span>
                <h3 className="font-serif text-2xl sm:text-[28px] text-[#252421]">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: CLOSING CTA */}
      <section className="py-24 sm:py-32 bg-[#747C61]/15 border-t border-[#252421]/10 text-center">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
          <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#747C61]">
            REMY Nightwear
          </p>
          <h2 className="remy-section-title text-[#252421]">
            Find your kind of{" "}
            <span className="italic text-[#B66D59]">comfort.</span>
          </h2>
          <div className="pt-4">
            <Link
              href="/shop"
              className="inline-flex items-center gap-3 bg-[#252421] text-[#FFFFFF] px-10 py-4 text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#B66D59] transition-colors"
            >
              Shop the Collection
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 9: NEWSLETTER */}
      <NewsletterSection />
    </StorefrontShell>
  );
}
