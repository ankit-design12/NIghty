"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";

export function FooterNewsletterForm() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setMsg(data.error || "Please enter a valid email.");
      } else {
        setMsg(data.message || "Subscribed.");
        setEmail("");
      }
    } catch {
      setMsg("Unable to subscribe.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="flex items-center border-b border-[#252421]/30 pb-2 gap-3"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          aria-label="Footer newsletter email"
          className="flex-1 bg-transparent text-sm text-[#252421] placeholder:text-[#57534E] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          aria-label="Subscribe"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] font-medium text-[#252421] hover:text-[#B66D59] transition-colors shrink-0"
        >
          {loading ? "..." : "Join"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>
      {msg && <p className="mt-2 text-xs text-[#252421]">{msg}</p>}
    </div>
  );
}
