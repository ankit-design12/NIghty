"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  blur?: boolean;
  className?: string;
}

/**
 * React Bits-inspired ScrollReveal & FadeContent wrapper.
 * Checks viewport proximity reliably and guarantees visibility for fast scroll / anchor jumps.
 */
export function ScrollReveal({
  children,
  delayMs = 0,
  blur = false,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const checkInView = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= (window.innerHeight || 900) + 120) {
        setVisible(true);
        return true;
      }
      return false;
    };

    if (checkInView()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 120) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0, rootMargin: "120px 0px 120px 0px" }
    );

    observer.observe(el);

    const onScroll = () => {
      if (checkInView()) {
        observer.unobserve(el);
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const safetyTimer = setTimeout(() => setVisible(true), 1200);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      clearTimeout(safetyTimer);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`transition-all duration-700 ${visible
          ? "opacity-100 translate-y-0 blur-0"
          : `opacity-0 translate-y-4 ${blur ? "blur-[2px]" : ""}`
        } ${className}`}
    >
      {children}
    </div>
  );
}

export function FadeContent({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  return (
    <ScrollReveal delayMs={delayMs} blur className={className}>
      {children}
    </ScrollReveal>
  );
}
