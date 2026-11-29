"use client";

import React, { useEffect, useRef, useState } from "react";

interface SplitTextProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  delayBaseMs?: number;
  staggerMs?: number;
}

/**
 * React Bits-inspired SplitText component.
 * Animates text word-by-word with restrained fashion-editorial easing
 * and automatic prefers-reduced-motion support.
 */
export function SplitText({
  text,
  className = "",
  as: Tag = "h1",
  delayBaseMs = 60,
  staggerMs = 55,
}: SplitTextProps) {
  const ref = useRef<HTMLElement | null>(null);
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

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = text.split(" ");

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={className}
      aria-label={text}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0"
        >
          <span
            style={{
              transitionDelay: `${delayBaseMs + idx * staggerMs}ms`,
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className={`inline-block transition-all duration-700 ${
              visible
                ? "translate-y-0 opacity-100 blur-0"
                : "translate-y-[105%] opacity-0 blur-[2px]"
            }`}
          >
            {word}
          </span>
        </span>
      ))}
    </Tag>
  );
}
