import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface EditorialArtFrameProps {
  variant: "hero" | "expand" | "story";
  imageUrl?: string | null;
}

/**
 * Typography-led neutral editorial compositions for REMY.
 * Pure surfaces, strong colour contrast (#F9F7F3, #FFFFFF, #E7D0CA, #747C61, #B66D59, #252421),
 * zero decorative flowers, ovals, or artificial graphic illustrations.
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
    // Editorial Campaign Lookbook Composition (typography & tonal architecture only)
    return (
      <div className="relative w-full grid grid-cols-12 gap-4 items-stretch select-none">
        {/* Primary Vertical Editorial Plate */}
        <div className="col-span-12 sm:col-span-8 bg-[#E7D0CA]/45 p-7 sm:p-10 min-h-[380px] sm:min-h-[480px] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] font-medium text-[#252421]/75">
            <span>Issue 01</span>
            <span>Everyday Collection</span>
          </div>

          <div className="my-auto py-8 space-y-4">
            <p className="text-xs uppercase tracking-[0.16em] text-[#B66D59] font-medium">
              Silhouette Index
            </p>
            <p className="font-serif text-4xl sm:text-5xl text-[#252421] leading-[1.02]">
              Softness, <br />
              <span className="italic">tailored for home.</span>
            </p>
          </div>

          <div className="pt-4 border-t border-[#252421]/15 flex items-center justify-between text-xs text-[#252421]/75">
            <span>Cotton &middot; Linen &middot; Rayon &middot; Kaftans</span>
            <span className="uppercase tracking-[0.14em]">Lookbook</span>
          </div>
        </div>

        {/* Side Staggered Index Column */}
        <div className="col-span-12 sm:col-span-4 grid grid-cols-2 sm:grid-cols-1 gap-4">
          <Link
            href="/collections/cotton"
            className="group bg-[#FFFFFF] border border-[#252421]/12 p-5 sm:p-6 flex flex-col justify-between min-h-[160px] hover:border-[#252421] transition-colors"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.12em] text-[#57534E]">
              <span>01</span>
              <ArrowUpRight className="h-4 w-4 text-[#252421] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <div>
              <p className="font-serif text-2xl text-[#252421]">Cotton</p>
              <p className="text-xs text-[#57534E] mt-1">Breathable ease</p>
            </div>
          </Link>

          <Link
            href="/collections/kaftans"
            className="group bg-[#747C61]/18 border border-[#747C61]/30 p-5 sm:p-6 flex flex-col justify-between min-h-[160px] hover:border-[#252421] transition-colors"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.12em] text-[#252421]/75">
              <span>04</span>
              <ArrowUpRight className="h-4 w-4 text-[#252421] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <div>
              <p className="font-serif text-2xl text-[#252421]">Kaftans</p>
              <p className="text-xs text-[#252421]/75 mt-1">
                Relaxed drape
              </p>
            </div>
          </Link>
        </div>
      </div>
    );
  }

  if (variant === "expand") {
    return (
      <div className="relative w-full min-h-[340px] sm:min-h-[420px] bg-[#747C61]/18 text-[#252421] overflow-hidden flex flex-col justify-between p-8 sm:p-14 lg:p-20 select-none">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#252421]/70">
          <span>REMY Philosophy</span>
          <span>Everyday Design</span>
        </div>

        <div className="my-auto py-8 max-w-4xl mx-auto text-center space-y-5">
          <h3 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.04] text-[#252421]">
            &ldquo;Everyday comfort deserves{" "}
            <span className="italic text-[#B66D59]">beautiful</span>{" "}
            design.&rdquo;
          </h3>
          <p className="text-base sm:text-lg text-[#252421]/80 max-w-xl mx-auto">
            Thoughtful nightwear proportions made to feel calm, flattering, and
            effortlessly wearable at home.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#252421]/65">
          <span>Cotton &middot; Linen &middot; Rayon &middot; Kaftans</span>
          <span>Editorial Showcase</span>
        </div>
      </div>
    );
  }

  // variant === "story"
  return (
    <div className="relative w-full bg-[#E7D0CA]/40 p-8 sm:p-12 min-h-[360px] sm:min-h-[440px] flex flex-col justify-between select-none">
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#252421]/70">
        <span>REMY Studio</span>
        <span>Brand Ethos</span>
      </div>

      <div className="my-auto py-8 space-y-5">
        <p className="font-serif italic text-3xl sm:text-4xl text-[#252421] leading-snug">
          Designed for the quiet hours of your day.
        </p>
        <div className="h-[1px] w-16 bg-[#B66D59]" />
        <p className="text-sm sm:text-base text-[#252421]/80 max-w-sm leading-relaxed">
          From evening wind-down to unhurried mornings, comfort and style belong
          together.
        </p>
      </div>

      <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#252421]/70 border-t border-[#252421]/15 pt-4">
        <span>Women&apos;s Nightwear</span>
        <span>XS &ndash; XXL</span>
      </div>
    </div>
  );
}
