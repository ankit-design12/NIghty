"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, CreditCard, ShieldCheck } from "lucide-react";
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

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: () => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.getElementById("razorpay-checkout-js");
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutClient({
  razorpayConfigured = false,
}: {
  razorpayConfigured?: boolean;
}) {
  const router = useRouter();
  const { items, subtotal, hasUnpricedItems, clearCart, closeCart } = useCart();

  useEffect(() => {
    closeCart();
    // Close slide-over drawer if user arrived directly via Buy Now
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canPayOnline =
    razorpayConfigured && !hasUnpricedItems && subtotal !== null && subtotal > 0;

  const [paymentMethod, setPaymentMethod] = useState<"COD" | "RAZORPAY">(
    canPayOnline ? "RAZORPAY" : "COD"
  );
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

    const chosenMethod: "COD" | "RAZORPAY" =
      paymentMethod === "RAZORPAY" && canPayOnline ? "RAZORPAY" : "COD";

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
          paymentMethod: chosenMethod,
          notes,
        }),
      });

      const data = (await res.json()) as {
        order?: { orderNumber: string };
        gateway?: {
          ready: boolean;
          gatewayOrderId: string | null;
          amountPaise: number | null;
          keyId: string | null;
          currency: string;
        } | null;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setError(data.error || "Unable to submit order.");
        setSubmitting(false);
        return;
      }

      if (chosenMethod === "COD") {
        clearCart();
        router.push(`/orders/${data.order.orderNumber}`);
        return;
      }

      if (!data.gateway?.ready || !data.gateway.gatewayOrderId || !data.gateway.keyId) {
        setError(
          "Online payment gateway is not active yet. Please choose Cash on Delivery."
        );
        setSubmitting(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError(
          "Unable to load Razorpay payment window. Please check your connection or use Cash on Delivery."
        );
        setSubmitting(false);
        return;
      }

      const orderNumber = data.order.orderNumber;
      const rzp = new window.Razorpay({
        key: data.gateway.keyId,
        amount: data.gateway.amountPaise,
        currency: data.gateway.currency || "INR",
        name: "REMY Nightwear",
        description: `Order ${orderNumber}`,
        order_id: data.gateway.gatewayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: "#252421" },
        handler: async (response: RazorpayHandlerResponse) => {
          const verifyRes = await fetch("/api/orders/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderNumber,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          if (!verifyRes.ok) {
            setError(
              `Payment verification failed for order ${orderNumber}. Contact support if debited.`
            );
            setSubmitting(false);
            return;
          }
          clearCart();
          router.push(`/orders/${orderNumber}`);
        },
        modal: {
          ondismiss: () => {
            setError(
              `Payment cancelled. Your order (${orderNumber}) was saved — retry or place a Cash on Delivery order.`
            );
            setSubmitting(false);
          },
        },
      });

      rzp.on("payment.failed", () => {
        setError("Payment did not complete. Please retry or use Cash on Delivery.");
        setSubmitting(false);
      });
      rzp.open();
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
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#B66D59] font-medium">
          REMY Checkout
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-light text-[#252421]">
          Shipping &amp; Payment Details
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

        {/* Right: Order Summary & Payment Choice */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-6 space-y-5">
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
                      <p className="text-xs text-[#57534E]">
                        Size: {item.size} &middot; Colour: {item.colour} &middot;
                        Qty: {item.quantity}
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
                <span className="text-[#57534E]">Subtotal</span>
                <span className="font-medium text-[#252421]">
                  {hasUnpricedItems || subtotal === null
                    ? "Price TBD"
                    : formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#57534E]">Shipping (India)</span>
                <span className="text-[#747C61] font-medium">Free</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="border-t border-[#252421]/12 pt-4 space-y-2.5">
              <p className="text-xs uppercase tracking-[0.14em] text-[#57534E]">
                Payment Method
              </p>

              <label
                className={`flex items-start gap-3 p-3.5 border cursor-pointer transition-colors ${
                  paymentMethod === "COD"
                    ? "border-[#252421] bg-[#F9F7F3]"
                    : "border-[#252421]/15 hover:border-[#252421]/40"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                  className="mt-1 accent-[#252421]"
                />
                <div className="text-xs space-y-0.5">
                  <span className="font-medium text-sm text-[#252421] inline-flex items-center gap-1.5">
                    <Banknote className="h-4 w-4 text-[#747C61]" />
                    Cash on Delivery (COD)
                  </span>
                  <p className="text-[#57534E]">
                    Pay by cash or UPI when your order is delivered.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-3.5 border transition-colors ${
                  !canPayOnline
                    ? "border-[#252421]/10 bg-[#F4EFE8]/60 opacity-70 cursor-not-allowed"
                    : paymentMethod === "RAZORPAY"
                      ? "border-[#252421] bg-[#F9F7F3] cursor-pointer"
                      : "border-[#252421]/15 hover:border-[#252421]/40 cursor-pointer"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  disabled={!canPayOnline}
                  checked={paymentMethod === "RAZORPAY" && canPayOnline}
                  onChange={() => setPaymentMethod("RAZORPAY")}
                  className="mt-1 accent-[#252421]"
                />
                <div className="text-xs space-y-0.5">
                  <span className="font-medium text-sm text-[#252421] inline-flex items-center gap-1.5">
                    <CreditCard className="h-4 w-4 text-[#B66D59]" />
                    Pay Online (UPI / Cards / Netbanking)
                  </span>
                  <p className="text-[#57534E]">
                    {razorpayConfigured
                      ? hasUnpricedItems
                        ? "Available once product prices are finalized."
                        : "Secured by Razorpay Checkout."
                      : "Activates automatically once Razorpay keys are added in Vercel."}
                  </p>
                </div>
              </label>
            </div>

            <div className="bg-[#F4EFE8] border border-[#252421]/12 p-3.5 text-xs text-[#252421]/80 flex items-start gap-2 leading-relaxed">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#747C61]" />
              <span>
                Your order is validated against live inventory and saved
                directly in REMY&apos;s order system.
              </span>
            </div>

            {error && (
              <p className="text-xs text-[#252421] bg-[#E7D0CA]/45 border border-[#B66D59]/45 px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#252421] text-[#F9F7F3] py-3.5 text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#B66D59] disabled:opacity-50 transition-colors"
            >
              {submitting
                ? "Processing Order..."
                : paymentMethod === "RAZORPAY" && canPayOnline
                  ? "Proceed to Razorpay Payment"
                  : "Place Order (Cash on Delivery)"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
