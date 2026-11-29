"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollVelocityProps {
  items: string[];
  baseVelocity?: number;
  className?: string;
}

/**
 * React Bits-inspired ScrollVelocity marquee.
 * Drifts smoothly and scales speed/direction subtly with scroll velocity.
 */
export function ScrollVelocity({
  items,
  baseVelocity = 0.45,
  className = "",
}: ScrollVelocityProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setReducedMotion(true);
      return;
    }

    let rafId = 0;
    let offset = 0;
    let lastScrollY = window.scrollY;
    let velocityBoost = 0;
    let direction = -1;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (Math.abs(delta) > 0.5) {
        direction = delta >= 0 ? -1 : 1;
        velocityBoost = Math.min(4.5, Math.abs(delta) * 0.085);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    const tick = () => {
      velocityBoost *= 0.92;
      const step = (baseVelocity + velocityBoost) * direction;
      offset += step;

      const el = trackRef.current;
      if (el) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          if (offset <= -halfWidth) offset += halfWidth;
          if (offset >= 0) offset -= halfWidth;
          el.style.transform = `translate3d(${offset}px, 0, 0)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, [baseVelocity]);

  if (reducedMotion) {
    return (
      <div className={`overflow-hidden py-4 text-center ${className}`}>
        <p className="font-serif text-3xl sm:text-5xl font-light italic text-[#252421]">
          {items[0]}
        </p>
      </div>
    );
  }

  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div className={`overflow-hidden select-none ${className}`}>
      <div
        ref={trackRef}
        className="flex w-max items-center whitespace-nowrap will-change-transform"
      >
        {repeated.map((text, idx) => (
          <div key={idx} className="flex items-center">
            <span className="font-serif text-3xl sm:text-5xl lg:text-6xl font-light tracking-[-0.01em] px-6 sm:px-10">
              {text}
            </span>
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rounded-full bg-current opacity-35"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
