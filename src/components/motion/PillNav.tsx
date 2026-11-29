"use client";

import React, { useState } from "react";
import Link from "next/link";

export interface PillNavItem {
  label: string;
  href: string;
  active?: boolean;
}

/**
 * React Bits-inspired PillNav for desktop header navigation.
 * Uses light Warm Ivory / Soft Sand / Dusty Rose tones (no dark nav blocks).
 */
export function PillNav({ items }: { items: PillNavItem[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <nav
      aria-label="Primary navigation"
      className="hidden lg:inline-flex items-center gap-1 rounded-full bg-[#F4EFE8]/65 p-1 border border-[#252421]/8"
      onMouseLeave={() => setHoveredIdx(null)}
    >
      {items.map((item, idx) => {
        const highlighted =
          hoveredIdx === idx || (hoveredIdx === null && item.active);
        return (
          <Link
            key={item.href + item.label}
            href={item.href}
            onMouseEnter={() => setHoveredIdx(idx)}
            className={`relative rounded-full px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] transition-all duration-300 ${
              highlighted
                ? "bg-[#FFFFFF] text-[#252421] shadow-xs"
                : "text-[#252421]/75 hover:text-[#252421]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
