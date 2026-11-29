"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export function CheckoutClient() {
  const router = useRouter();
  const { items, subtotal, hasUnpricedItems, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Maharashtra");
  const [pinCode, setPinCode] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: {
            line1,
            line2,
            city,
            state,
            pinCode,
            country: "India",
          },
          items: items.map((i) => ({
            productId: i.productId,
            size: i.size,
            colour: i.colour,
            quantity: i.quantity,
          })),
          notes,
        }),
      });

      const data = (await res.json()) as {
        order?: { orderNumber: string };
        error?: string;
      };

      if (!res.ok || !data.order) {
        setError(data.error || "Unable to submit order.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/orders/${data.order.orderNumber}`);
    } catch {
      setError("Network error while submitting order.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl text-[#252421]">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-[#252421]/70">
          Add items from the REMY collection before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-[#252421] text-[#F9F7F3] px-7 py-3 text-xs uppercase tracking-[0.18em]"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-[#252421]/12 pb-6 mb-8">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#252421]/60">
          REMY Checkout
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-light text-[#252421]">
          Shipping &amp; Order Details
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left: Customer & Shipping Form */}
        <div className="lg:col-span-7 space-y-6 bg-[#FFFFFF] border border-[#252421]/12 p-6 sm:p-8">
          <div>
            <h2 className="font-serif text-2xl text-[#252421] mb-4">
              Customer Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252421]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252421]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252421]"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#252421]/12">
            <h2 className="font-serif text-2xl text-[#252421] mb-4">
              Shipping Address (India)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
                  Address Line 1 *
                </label>
                <input
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="House/Flat No., Building, Street"
                  className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252421]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
                  Address Line 2 (Optional)
                </label>
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Landmark, Locality"
                  className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252421]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252421]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
                  State *
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252421]"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="6-digit PIN"
                  className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252421]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1.5">
                  Order Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3.5 py-2 text-sm focus:outline-none focus:border-[#252421]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary & Razorpay Gateway Notice */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-6 space-y-4">
            <h2 className="font-serif text-2xl text-[#252421]">
              Order Summary
            </h2>

            <ul className="divide-y divide-[#252421]/10 text-sm">
              {items.map((item) => {
                const unit = item.discountedPrice ?? item.price;
                return (
                  <li
                    key={item.key}
                    className="py-3 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-medium text-[#252421]">{item.name}</p>
                      <p className="text-xs text-[#252421]/65">
                        Size: {item.size} &middot; Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="text-[#252421] shrink-0">
                      {unit !== null
                        ? formatPrice(unit * item.quantity)
                        : "Price TBD"}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-[#252421]/12 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#252421]/70">Subtotal</span>
                <span className="font-medium">
                  {hasUnpricedItems || subtotal === null
                    ? "Price TBD"
                    : formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#252421]/70">Payment Gateway</span>
                <span>Razorpay (INR)</span>
              </div>
            </div>

            {/* Honest Payment Gateway Architecture Disclosure */}
            <div className="bg-[#F4EFE8] border border-[#252421]/12 p-4 text-xs text-[#252421]/80 space-y-1.5 leading-relaxed">
              <div className="flex items-center gap-2 font-medium text-[#252421]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Razorpay Integration Ready</span>
              </div>
              <p>
                Submitting this checkout creates a real order record in REMY&apos;s
                order management system. Unless live Razorpay keys are
                configured, payment is recorded honestly as{" "}
                <strong>Pending Gateway Setup</strong> and is never simulated.
              </p>
            </div>

            {error && (
              <p className="text-xs text-[#252421] bg-[#E7D0CA]/35 border border-[#57534E]/45 px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#252421] text-[#F9F7F3] py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#252421]/90 disabled:opacity-50 transition-colors"
            >
              {submitting ? "Creating Order..." : "Confirm Order"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
