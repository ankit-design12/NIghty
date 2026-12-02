import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSiteSettings } from "@/lib/db";
import { StorefrontShell } from "@/components/StorefrontShell";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const settings = await getSiteSettings();
  return (
    <StorefrontShell>
      {/* Editorial Manifesto Opening */}
      <section className="bg-[#F9F7F3] border-b border-[#252421]/10">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#B66D59]">
                About REMY
              </p>
              <h1 className="remy-hero-title text-[#252421]">
                {settings.brandIntroTitle}
              </h1>
              <p className="text-lg sm:text-xl text-[#252421]/80 leading-relaxed max-w-2xl">
                {settings.brandIntroBody}
              </p>
              <div className="pt-2">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-3 bg-[#252421] text-[#FFFFFF] px-8 py-4 text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#B66D59] transition-colors"
                >
                  Explore Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-5">
              <div className="bg-[#E7D0CA]/45 p-8 sm:p-10 space-y-3">
                <span className="text-xs uppercase tracking-[0.16em] font-medium text-[#252421]/70">
                  Our Philosophy
                </span>
                <p className="font-serif italic text-3xl sm:text-4xl text-[#252421] leading-snug">
                  &ldquo;Everyday comfort deserves beautiful design.&rdquo;
                </p>
              </div>
              <div className="bg-[#747C61]/18 p-8 sm:p-10 space-y-2">
                <span className="text-xs uppercase tracking-[0.16em] font-medium text-[#747C61]">
                  Four Core Collections
                </span>
                <p className="font-serif text-2xl sm:text-3xl text-[#252421]">
                  Cotton &middot; Linen &middot; Rayon &middot; Kaftans
                </p>
                <p className="text-sm text-[#252421]/75">
                  Designed for relaxed everyday wear in sizes XS through XXL.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Brand Pillars */}
      <section className="bg-[#FFFFFF] py-16 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="border-t border-[#252421]/15 pt-6 space-y-3">
              <span className="text-xs uppercase tracking-[0.16em] font-medium text-[#B66D59]">
                01 &middot; Comfort First
              </span>
              <h2 className="remy-collection-title text-[#252421]">
                Everyday Ease
              </h2>
              <p className="text-base text-[#57534E] leading-relaxed">
                REMY focuses on comfortable nightwear silhouettes built for
                relaxed evenings and calm mornings at home.
              </p>
            </div>
            <div className="border-t border-[#252421]/15 pt-6 space-y-3">
              <span className="text-xs uppercase tracking-[0.16em] font-medium text-[#747C61]">
                02 &middot; Fabrics
              </span>
              <h2 className="remy-collection-title text-[#252421]">
                Four Distinct Lines
              </h2>
              <p className="text-base text-[#57534E] leading-relaxed">
                Our collection spans Cotton Nighties, Linen Nighties, Rayon
                Nighties, and relaxed Kaftans.
              </p>
            </div>
            <div className="border-t border-[#252421]/15 pt-6 space-y-3">
              <span className="text-xs uppercase tracking-[0.16em] font-medium text-[#B66D59]">
                03 &middot; Expression
              </span>
              <h2 className="remy-collection-title text-[#252421]">
                Approachable Style
              </h2>
              <p className="text-base text-[#57534E] leading-relaxed">
                Thoughtful proportions and warm, wearable tones so nightwear
                feels both personal and contemporary.
              </p>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
