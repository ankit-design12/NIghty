import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

interface EditorialArtFrameProps {
  variant: "hero" | "expand" | "story";
  imageUrl?: string | null;
}

const SILHOUETTE_INDEX = [
  {
    num: "01",
    title: "Cotton",
    subtitle: "Soft Cotton",
    href: "/collections/cotton",
    cardClass: "bg-[#FFFFFF] border-[#252421]/18 hover:border-[#252421]",
  },
  {
    num: "02",
    title: "Linen",
    subtitle: "Co-ord Sets",
    href: "/collections/linen",
    cardClass: "bg-[#E2E7DC] border-[#747C61]/45 hover:border-[#252421]",
  },
  {
    num: "03",
    title: "Rayon",
    subtitle: "Fluid Rayon",
    href: "/collections/rayon",
    cardClass: "bg-[#F3E2DE] border-[#B66D59]/35 hover:border-[#252421]",
  },
  {
    num: "04",
    title: "Kaftans",
    subtitle: "Relaxed drape",
    href: "/collections/kaftans",
    cardClass: "bg-[#EDE6DC] border-[#252421]/20 hover:border-[#252421]",
  },
];

/**
 * Typography-led neutral editorial compositions for REMY.
 * High-contrast solid tonal surfaces visible reliably across laptop LCD & mobile OLED screens.
 */
export function EditorialArtFrame({
  variant,
  imageUrl,
}: EditorialArtFrameProps) {
  if (imageUrl) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#F4EFE8]">
        <img
          src={imageUrl}
          alt="REMY editorial visual"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (variant === "hero") {
    return (
      <div className="relative w-full grid grid-cols-12 gap-4 items-stretch select-none">
        {/* Primary Editorial Lookbook Plate (Full Card Clickable) */}
        <Link
          href="/collections"
          className="group col-span-12 sm:col-span-7 bg-[#EFE0DA] border border-[#252421]/15 hover:border-[#252421] p-7 sm:p-9 min-h-[380px] sm:min-h-[480px] flex flex-col justify-between transition-colors"
        >
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] font-medium text-[#252421]/85">
            <span>Issue 01</span>
            <span>Everyday Collection</span>
          </div>

          <div className="my-auto py-8 space-y-4">
            <p className="text-xs uppercase tracking-[0.16em] text-[#B66D59] font-semibold">
              Silhouette Index
            </p>
            <p className="font-serif text-4xl sm:text-5xl text-[#252421] leading-[1.02]">
              Softness, <br />
              <span className="italic">tailored for home.</span>
            </p>
          </div>

          <div className="pt-4 border-t border-[#252421]/20 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#252421]">
              Explore All 4 Collections
            </span>
            <span className="h-10 w-10 rounded-full bg-[#252421] text-[#FFFFFF] flex items-center justify-center group-hover:bg-[#B66D59] transition-colors shrink-0">
              <ArrowRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </Link>

        {/* Side Aligned 4-Collection Quick Lookup Index (All 4 Categories Visible & High Contrast) */}
        <div className="col-span-12 sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-3">
          {SILHOUETTE_INDEX.map((item) => (
            <Link
              key={item.num}
              href={item.href}
              className={`group border px-5 py-4 flex items-center justify-between gap-3 transition-all ${item.cardClass}`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] font-medium text-[#252421]/75">
                  <span>{item.num}</span>
                  <span>&middot;</span>
                  <span className="truncate">{item.subtitle}</span>
                </div>
                <p className="mt-1 font-serif text-2xl sm:text-[26px] text-[#252421] leading-none group-hover:text-[#B66D59] transition-colors">
                  {item.title}
                </p>
              </div>
              <span className="h-10 w-10 rounded-full border border-[#252421]/25 bg-[#FFFFFF]/80 text-[#252421] flex items-center justify-center shrink-0 group-hover:bg-[#252421] group-hover:text-[#FFFFFF] group-hover:border-[#252421] transition-colors">
                <ArrowUpRight className="h-5 w-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "expand") {
    return (
      <div className="relative w-full min-h-[340px] sm:min-h-[420px] bg-[#E2E7DC] border border-[#747C61]/30 text-[#252421] overflow-hidden flex flex-col justify-between p-8 sm:p-14 lg:p-20 select-none">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#252421]/80 font-medium">
          <span>REMY Philosophy</span>
          <span>Everyday Design</span>
        </div>

        <div className="my-auto py-8 max-w-4xl mx-auto text-center space-y-5">
          <h3 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.04] text-[#252421]">
            &ldquo;Everyday comfort deserves{" "}
            <span className="italic text-[#B66D59]">beautiful</span>{" "}
            design.&rdquo;
          </h3>
          <p className="text-base sm:text-lg text-[#252421]/85 max-w-xl mx-auto">
            Thoughtful nightwear proportions made to feel calm, flattering, and
            effortlessly wearable at home.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#252421]/75 font-medium">
          <span>Cotton &middot; Linen &middot; Rayon &middot; Kaftans</span>
          <span>Editorial Showcase</span>
        </div>
      </div>
    );
  }

  // variant === "story"
  return (
    <div className="relative w-full bg-[#EFE0DA] border border-[#252421]/15 p-8 sm:p-12 min-h-[360px] sm:min-h-[440px] flex flex-col justify-between select-none">
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#252421]/80 font-medium">
        <span>REMY Studio</span>
        <span>Brand Ethos</span>
      </div>

      <div className="my-auto py-8 space-y-5">
        <p className="font-serif italic text-3xl sm:text-4xl text-[#252421] leading-snug">
          Designed for the quiet hours of your day.
        </p>
        <div className="h-[1px] w-16 bg-[#B66D59]" />
        <p className="text-sm sm:text-base text-[#252421]/85 max-w-sm leading-relaxed">
          From evening wind-down to unhurried mornings, comfort and style belong
          together.
        </p>
      </div>

      <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#252421]/80 font-medium border-t border-[#252421]/15 pt-4">
        <span>Women&apos;s Nightwear</span>
        <span>L &ndash; XXL</span>
      </div>
    </div>
  );
}
