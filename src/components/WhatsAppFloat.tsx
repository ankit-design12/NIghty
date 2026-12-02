"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/format";

export function WhatsAppFloat({ whatsappNumber }: { whatsappNumber: string }) {
  const url = whatsappNumber
    ? buildWhatsAppUrl(
        whatsappNumber,
        "Hello REMY, I would like help choosing a nightwear style or size."
      )
    : null;

  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with REMY on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 bg-[#252421] text-[#F9F7F3] px-4 py-3 text-xs uppercase tracking-[0.14em] font-medium shadow-lg border border-[#F9F7F3]/15 hover:bg-[#B66D59] transition-colors"
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}
