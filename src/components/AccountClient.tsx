"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, LogOut, Package, Search, Trash2 } from "lucide-react";
import type { Order } from "@/types";
import { formatPrice } from "@/lib/format";
import { useWishlist } from "@/context/WishlistContext";

interface SessionData {
  userId: string;
  email: string;
  name: string;
  role: "ADMIN" | "CUSTOMER";
}

export function AccountClient({
  initialSession,
}: {
  initialSession: SessionData | null;
}) {
  const router = useRouter();
  const { items: wishlistItems, toggleWishlist } = useWishlist();
  const [session, setSession] = useState<SessionData | null>(initialSession);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [lookupOrderNo, setLookupOrderNo] = useState("");
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupResult, setLookupResult] = useState<Order | null>(null);
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    if (!session) return;
    fetch("/api/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d: { orders?: Order[] }) => setOrders(d.orders || []))
      .catch(() => {});
  }, [session]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError("");

    const endpoint =
      mode === "login" ? "/api/auth/login" : "/api/auth/register";
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { email, password }
            : { name, email, phone, password }
        ),
      });
      const data = (await res.json()) as {
        user?: SessionData & { id: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setAuthError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }
      setSession({
        userId: data.user.id,
        email: data.user.email,
        name: data.user.name,
        role: data.user.role,
      });
      setLoading(false);
      router.refresh();
    } catch {
      setAuthError("Unable to reach server.");
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setSession(null);
    setOrders([]);
    router.refresh();
  };

  const handleOrderLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError("");
    setLookupResult(null);
    const res = await fetch(
      `/api/orders?orderNumber=${encodeURIComponent(
        lookupOrderNo
      )}&email=${encodeURIComponent(lookupEmail)}`
    );
    const data = (await res.json()) as { order?: Order; error?: string };
    if (!res.ok || !data.order) {
      setLookupError(data.error || "No matching order found.");
      return;
    }
    setLookupResult(data.order);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-[#252421]/12 pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#252421]/60">
            REMY Account
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-light text-[#252421]">
            {session ? `Welcome, ${session.name}` : "Customer Account"}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          {session?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="bg-[#252421] text-[#F9F7F3] px-4 py-2 text-xs uppercase tracking-[0.16em]"
            >
              Open Admin Dashboard
            </Link>
          )}
          {session && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-[#252421]/25 px-4 py-2 text-xs uppercase tracking-[0.16em]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Auth or Order History */}
        <div className="lg:col-span-7">
          {!session ? (
            <div className="bg-[#FFFFFF] border border-[#252421]/12 p-6 sm:p-8">
              <div className="flex gap-4 border-b border-[#252421]/12 pb-4 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setAuthError("");
                  }}
                  className={`text-xs uppercase tracking-[0.18em] pb-1 ${
                    mode === "login"
                      ? "border-b-2 border-[#252421] text-[#252421] font-medium"
                      : "text-[#252421]/55"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setAuthError("");
                  }}
                  className={`text-xs uppercase tracking-[0.18em] pb-1 ${
                    mode === "register"
                      ? "border-b-2 border-[#252421] text-[#252421] font-medium"
                      : "text-[#252421]/55"
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleAuth} className="space-y-4">
                {mode === "register" && (
                  <>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                        Phone Number (Optional)
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm"
                  />
                </div>

                {authError && (
                  <p className="text-xs text-[#252421]">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#252421] text-[#F9F7F3] py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#252421]/90"
                >
                  {loading
                    ? "Please wait..."
                    : mode === "login"
                      ? "Sign In"
                      : "Create Account"}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#252421]/12 text-xs text-[#252421]/70 flex items-center justify-between">
                <span>Store Owner?</span>
                <Link
                  href="/admin/login"
                  className="underline underline-offset-4 text-[#252421]"
                >
                  Go to Admin Portal
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-[#FFFFFF] border border-[#252421]/12 p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-[#252421]" />
                <h2 className="font-serif text-2xl text-[#252421]">
                  Your Orders
                </h2>
              </div>
              {orders.length === 0 ? (
                <p className="text-sm text-[#252421]/70">
                  No orders found for {session.email}.
                </p>
              ) : (
                <div className="divide-y divide-[#252421]/12">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <Link
                          href={`/orders/${order.orderNumber}`}
                          className="font-medium text-[#252421] underline underline-offset-4"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="text-xs text-[#252421]/65 mt-0.5">
                          {new Date(order.createdAt).toISOString().slice(0, 10)} &middot;{" "}
                          {order.items.length} item(s) &middot; Status:{" "}
                          {order.fulfillmentStatus}
                        </p>
                      </div>
                      <span className="text-sm font-medium">
                        {order.totalAmount !== null
                          ? formatPrice(order.totalAmount)
                          : "Price TBD"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Guest Order Lookup */}
        <div className="lg:col-span-5">
          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-[#252421]" />
              <h2 className="font-serif text-2xl text-[#252421]">
                Track an Order
              </h2>
            </div>
            <p className="text-xs text-[#252421]/70 leading-relaxed">
              Check the status of a recent order using your order number and the
              email used at checkout.
            </p>
            <form onSubmit={handleOrderLookup} className="space-y-3">
              <input
                type="text"
                required
                value={lookupOrderNo}
                onChange={(e) => setLookupOrderNo(e.target.value)}
                placeholder="Order Number (e.g. RMY-2026-1234)"
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm"
              />
              <input
                type="email"
                required
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                placeholder="Checkout Email"
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full border border-[#252421] py-2.5 text-xs uppercase tracking-[0.16em] text-[#252421] hover:bg-[#252421] hover:text-[#F9F7F3] transition-colors"
              >
                Look Up Order
              </button>
            </form>

            {lookupError && (
              <p className="text-xs text-[#252421]">{lookupError}</p>
            )}
            {lookupResult && (
              <div className="bg-[#F4EFE8] p-4 text-xs space-y-1.5 border border-[#252421]/12">
                <p className="font-medium text-[#252421]">
                  {lookupResult.orderNumber}
                </p>
                <p>Fulfillment: {lookupResult.fulfillmentStatus}</p>
                <p>Payment: {lookupResult.paymentStatus}</p>
                <Link
                  href={`/orders/${lookupResult.orderNumber}`}
                  className="inline-block underline underline-offset-4 pt-1"
                >
                  Open Full Order Summary
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Saved Wishlist */}
      <section id="wishlist" className="mt-14 pt-10 border-t border-[#252421]/12">
        <div className="flex items-center gap-2 mb-6">
          <Heart className="h-4 w-4 text-[#252421]" />
          <h2 className="font-serif text-3xl font-light text-[#252421]">
            Saved Wishlist ({wishlistItems.length})
          </h2>
        </div>

        {wishlistItems.length === 0 ? (
          <p className="text-sm text-[#252421]/65">
            No items saved yet. Tap the heart icon on any product to save it for
            later.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {wishlistItems.map((item) => (
              <div
                key={item.productId}
                className="bg-[#FFFFFF] border border-[#252421]/12 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-serif text-lg text-[#252421] hover:underline block truncate"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#252421]/60 mt-0.5">
                    {item.categoryName} &middot;{" "}
                    {formatPrice(item.discountedPrice ?? item.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWishlist(item)}
                  aria-label="Remove from wishlist"
                  className="p-1.5 text-[#252421]/50 hover:text-[#252421]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
