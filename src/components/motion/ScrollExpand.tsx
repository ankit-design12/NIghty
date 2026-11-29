"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollExpandProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * React Bits-inspired ScrollExpand wrapper.
 * Smoothly expands an editorial frame from inset to full-bleed width
 * as the user scrolls through the section.
 */
export function ScrollExpand({ children, className = "" }: ScrollExpandProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setProgress(1);
      return;
    }

    let raf = 0;

    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh - rect.top) / (vh * 0.85);
      const clamped = Math.max(0, Math.min(1, raw));
      setProgress(clamped);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const scale = 0.88 + progress * 0.12;
  const radius = Math.round((1 - progress) * 18);

  return (
    <div ref={containerRef} className={`w-full overflow-hidden ${className}`}>
      <div
        style={{
          transform: `scale(${scale})`,
          borderRadius: `${radius}px`,
          transition: "transform 80ms linear, border-radius 80ms linear",
        }}
        className="w-full overflow-hidden origin-center will-change-transform"
      >
        {children}
      </div>
    </div>
  );
}
