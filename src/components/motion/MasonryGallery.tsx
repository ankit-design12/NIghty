import React from "react";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";

export interface MasonryTile {
  id: string;
  imageUrl?: string | null;
  categoryLabel: string;
  title: string;
  note: string;
  theme?: string;
  aspectClass?: string;
}

/**
 * React Bits-inspired responsive Masonry gallery layout.
 * Uses neutral editorial frames in Phase 1 and renders actual uploaded
 * REMY photography in Phase 2.
 */
export function MasonryGallery({ tiles }: { tiles: MasonryTile[] }) {
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
      {tiles.map((tile) => (
        <div key={tile.id} className="break-inside-avoid group">
          <MediaPlaceholder
            imageUrl={tile.imageUrl}
            alt={tile.title}
            categoryLabel={tile.categoryLabel}
            placeholderTitle={tile.title}
            placeholderNote={tile.note}
            theme={tile.theme || "cotton"}
            aspectClass={tile.aspectClass || "aspect-[3/4]"}
            fit="contain"
          />
        </div>
      ))}
    </div>
  );
}
