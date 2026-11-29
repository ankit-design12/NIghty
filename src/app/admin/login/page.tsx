"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@remy.local");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        user?: { role: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Invalid credentials.");
        setLoading(false);
        return;
      }
      if (data.user.role !== "ADMIN") {
        setError("This account does not have administrator privileges.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F3] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#FFFFFF] border border-[#252421]/15 p-8 sm:p-10 space-y-6">
        <div className="text-center space-y-2">
          <Link
            href="/"
            className="font-serif text-3xl tracking-[0.28em] font-light text-[#252421]"
          >
            REMY
          </Link>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#252421]/60">
            Store Owner Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252421]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252421]"
            />
          </div>

          {error && (
            <p className="text-xs text-[#252421] bg-[#E7D0CA]/35 border border-[#57534E]/45 px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#252421] text-[#F9F7F3] py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#252421]/90 disabled:opacity-50"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? "Signing In..." : "Sign In to Admin"}
          </button>
        </form>

        <div className="bg-[#F4EFE8] border border-[#252421]/12 p-4 text-xs text-[#252421]/80 space-y-1">
          <p className="font-medium text-[#252421]">
            Phase 1 Default Admin Access
          </p>
          <p>
            Email: <code>admin@remy.local</code>
          </p>
          <p>
            Password: <code>RemyAdmin2026!</code>
          </p>
          <p className="text-[11px] text-[#252421]/60 pt-1">
            Configure <code>REMY_ADMIN_EMAIL</code> and{" "}
            <code>REMY_ADMIN_PASSWORD</code> in environment variables for
            production.
          </p>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.16em] text-[#252421]/70 underline underline-offset-4"
          >
            Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
