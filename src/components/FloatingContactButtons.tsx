"use client";

import React from "react";
import { buildWhatsAppUrl } from "@/lib/format";

interface FloatingContactButtonsProps {
  whatsappNumber: string;
  instagramUrl?: string;
}

export function FloatingContactButtons({
  whatsappNumber,
  instagramUrl,
}: FloatingContactButtonsProps) {
  const waUrl = whatsappNumber
    ? buildWhatsAppUrl(
        whatsappNumber,
        "Hello REMY, I would like help choosing a nightwear style or size."
      )
    : null;

  const cleanIgUrl = instagramUrl?.trim() || null;

  if (!waUrl && !cleanIgUrl) return null;

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-3">
      {cleanIgUrl && (
        <a
          href={cleanIgUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Follow REMY on Instagram"
          title="Follow REMY on Instagram"
          className="group flex items-center gap-2.5"
        >
          <span className="hidden sm:inline-block opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 bg-[#252421] text-[#FFFFFF] text-[11px] uppercase tracking-[0.12em] font-medium px-3 py-1.5 rounded-full shadow-md pointer-events-none">
            Instagram
          </span>
          <span className="h-12 w-12 sm:h-13 sm:w-13 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-[#FFFFFF] flex items-center justify-center shadow-lg ring-2 ring-[#FFFFFF] group-hover:scale-105 transition-transform">
            {/* Authentic Instagram camera glyph */}
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-6 w-6 fill-none stroke-current"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" ry="5.5" />
              <circle cx="12" cy="12" r="4.2" />
              <circle cx="17.5" cy="6.5" r="1.2" className="fill-current stroke-none" />
            </svg>
          </span>
        </a>
      )}

      {waUrl && (
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with REMY on WhatsApp"
          title="Chat with REMY on WhatsApp"
          className="group flex items-center gap-2.5"
        >
          <span className="hidden sm:inline-block opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 bg-[#252421] text-[#FFFFFF] text-[11px] uppercase tracking-[0.12em] font-medium px-3 py-1.5 rounded-full shadow-md pointer-events-none">
            WhatsApp Us
          </span>
          <span className="h-12 w-12 sm:h-13 sm:w-13 rounded-full bg-[#25D366] text-[#FFFFFF] flex items-center justify-center shadow-lg ring-2 ring-[#FFFFFF] group-hover:scale-105 transition-transform">
            {/* Authentic WhatsApp phone-in-speech-bubble glyph */}
            <svg
              viewBox="0 0 32 32"
              aria-hidden="true"
              className="h-7 w-7 fill-current"
            >
              <path d="M16 3C8.832 3 3 8.832 3 16c0 2.51.72 4.853 1.964 6.843L3.36 28.64l5.958-1.563A12.927 12.927 0 0 0 16 29c7.168 0 13-5.832 13-13S23.168 3 16 3Zm0 23.688c-2.177 0-4.21-.648-5.915-1.76l-.424-.268-3.536.928.944-3.448-.29-.445A10.635 10.635 0 0 1 5.312 16C5.312 10.107 10.107 5.312 16 5.312S26.688 10.107 26.688 16 21.893 26.688 16 26.688Zm5.86-7.997c-.32-.16-1.897-.936-2.19-1.043-.294-.107-.508-.16-.722.16-.214.32-.829 1.043-1.016 1.257-.187.214-.374.241-.695.08-.32-.16-1.353-.499-2.578-1.591-.953-.85-1.597-1.9-1.784-2.22-.187-.32-.02-.493.14-.653.145-.144.32-.374.482-.562.16-.187.213-.32.32-.535.107-.214.054-.401-.027-.562-.08-.16-.722-1.739-.989-2.381-.26-.625-.525-.54-.722-.55l-.615-.01c-.214 0-.561.08-.855.401-.294.32-1.123 1.097-1.123 2.675s1.15 3.103 1.31 3.317c.16.214 2.263 3.455 5.483 4.845.766.33 1.363.528 1.83.676.769.244 1.468.21 2.021.127.617-.092 1.897-.775 2.165-1.524.267-.749.267-1.391.187-1.524-.08-.134-.294-.214-.615-.374Z" />
            </svg>
          </span>
        </a>
      )}
    </div>
  );
}
