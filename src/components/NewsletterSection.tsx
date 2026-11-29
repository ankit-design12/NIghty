"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Please enter a valid email address.");
        return;
      }
      setStatus("success");
      setMessage(data.message || "Thank you for subscribing.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Unable to subscribe right now. Please try again.");
    }
  };

  return (
    <section className="bg-[#F9F7F3] py-20 sm:py-24 border-t border-[#252421]/10">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
        <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#B66D59]">
          The REMY Journal
        </p>
        <h2 className="mt-3 remy-section-title text-[#252421]">
          Notes from R<span className="italic">E</span>MY
        </h2>
        <p className="mt-4 text-base text-[#57534E] leading-relaxed max-w-md mx-auto">
          Receive updates on new collections, seasonal fabrics, and upcoming
          launches.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-end gap-4 max-w-lg mx-auto"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            aria-label="Email address"
            className="flex-1 bg-[#FFFFFF] border border-[#252421]/25 px-4 py-3.5 text-base text-[#252421] placeholder:text-[#57534E] focus:outline-none focus:border-[#252421] transition-colors"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex items-center justify-center gap-2 bg-[#252421] text-[#FFFFFF] px-8 py-4 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#B66D59] disabled:opacity-60 transition-colors shrink-0"
          >
            {status === "loading" ? "Joining" : "Subscribe"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {message && (
          <p
            className={`mt-5 text-sm ${status === "error" ? "text-[#B66D59] font-medium" : "text-[#252421]"
              }`}
          >
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
