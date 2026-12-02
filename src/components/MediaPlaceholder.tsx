import React from "react";

interface MediaPlaceholderProps {
  imageUrl?: string | null;
  alt?: string;
  categoryLabel: string;
  placeholderTitle?: string;
  placeholderNote?: string;
  theme?: "cotton" | "linen" | "rayon" | "kaftan" | string;
  aspectClass?: string;
  fit?: "cover" | "contain";
  compact?: boolean;
  hoverZoom?: boolean;
  hideTopLabels?: boolean;
}

const SURFACE_MAP: Record<string, { bg: string; wash: string }> = {
  cotton: {
    bg: "bg-[#F4EFE8]",
    wash: "bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.85),transparent_65%),radial-gradient(ellipse_at_bottom_right,rgba(231,208,202,0.35),transparent_60%)]",
  },
  linen: {
    bg: "bg-[#ECEFE7]",
    wash: "bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.85),transparent_65%),radial-gradient(ellipse_at_bottom_right,rgba(116,124,97,0.18),transparent_60%)]",
  },
  rayon: {
    bg: "bg-[#F5EAE7]",
    wash: "bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.85),transparent_65%),radial-gradient(ellipse_at_bottom_right,rgba(182,109,89,0.14),transparent_60%)]",
  },
  kaftan: {
    bg: "bg-[#F1ECE4]",
    wash: "bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.9),transparent_65%),radial-gradient(ellipse_at_bottom_right,rgba(231,208,202,0.28),transparent_60%)]",
  },
};

/**
 * Studio cyclorama neutral placeholder.
 * Uses pure surface tone, soft studio lighting gradients, and clean typography—
 * zero artificial illustrations, zero ovals, and zero wireframe borders.
 * Automatically renders uploaded product/collection photography in Phase 2.
 */
export function MediaPlaceholder({
  imageUrl,
  alt = "REMY garment frame",
  categoryLabel,
  placeholderTitle,
  placeholderNote,
  theme = "cotton",
  aspectClass = "aspect-[3/4]",
  fit = "contain",
  compact = false,
  hoverZoom = true,
  hideTopLabels = false,
}: MediaPlaceholderProps) {
  if (imageUrl) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-[#FFFFFF] ${aspectClass}`}
      >
        <img
          src={imageUrl}
          alt={alt}
          loading="eager"
          decoding="async"
          className={`h-full w-full transition-transform duration-700 ease-out ${hoverZoom ? "group-hover:scale-[1.03]" : ""
            } ${fit === "cover" ? "object-cover object-top" : "object-contain p-1"}`}
        />
      </div>
    );
  }

  const surface = SURFACE_MAP[theme] || SURFACE_MAP.cotton;

  return (
    <div
      className={`relative w-full overflow-hidden ${surface.bg} ${aspectClass} flex flex-col justify-between select-none transition-transform duration-500`}
      aria-label={`${categoryLabel} neutral photography placeholder`}
    >
      {/* Subtle studio cyclorama tonal gradient */}
      <div
        className={`pointer-events-none absolute inset-0 ${surface.wash} transition-opacity duration-500`}
      />

      {/* Top micro-folio */}
      {!hideTopLabels ? (
        <div
          className={`relative z-10 flex items-center justify-between ${compact ? "px-2.5 pt-2.5" : "px-5 pt-5 sm:px-6 sm:pt-6"
            }`}
        >
          <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[#252421]/70">
            {categoryLabel}
          </span>
          {!compact && placeholderNote && (
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#57534E]">
              {placeholderNote}
            </span>
          )}
        </div>
      ) : (
        <div className="pt-10" />
      )}

      {/* Clean open whitespace center — no artificial graphics */}
      <div className="relative z-10 flex-1" />

      {/* Bottom restrained editorial caption */}
      {!compact ? (
        <div className="relative z-10 px-5 pb-5 sm:px-6 sm:pb-6 flex items-end justify-between gap-3">
          <div>
            {placeholderTitle && (
              <p className="font-serif italic text-xl sm:text-2xl text-[#252421]/80 leading-none">
                {placeholderTitle}
              </p>
            )}
          </div>
          <span className="text-[11px] uppercase tracking-[0.12em] text-[#57534E]">
            Photo Slot
          </span>
        </div>
      ) : (
        <div className="relative z-10 px-2 pb-2 text-[10px] uppercase tracking-[0.1em] text-[#57534E]">
          {placeholderTitle || categoryLabel}
        </div>
      )}
    </div>
  );
}
