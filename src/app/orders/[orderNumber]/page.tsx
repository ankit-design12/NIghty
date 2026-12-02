import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { getOrderByNumber } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { StorefrontShell } from "@/components/StorefrontShell";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber);
  if (!order) {
    notFound();
  }

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-[#FFFFFF] border border-[#252421]/15 p-6 sm:p-10 space-y-6">
          <div className="flex items-start gap-3 border-b border-[#252421]/12 pb-6">
            {order.paymentStatus === "PAID" ? (
              <CheckCircle2 className="h-7 w-7 text-[#252421] shrink-0 mt-0.5" />
            ) : (
              <Clock className="h-7 w-7 text-[#252421]/75 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#252421]/60">
                Order Logged
              </p>
              <h1 className="mt-1 font-serif text-3xl text-[#252421]">
                Order {order.orderNumber}
              </h1>
              <p className="mt-1.5 text-sm text-[#252421]/75">
                Thank you, {order.customerName}. Your order details have been
                saved in REMY&apos;s order system.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F9F7F3] p-4 border border-[#252421]/10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#252421]/60">
                Payment Status
              </p>
              <p className="mt-1 font-medium text-[#252421]">
                {order.paymentStatus === "PENDING_GATEWAY"
                  ? "Pending Razorpay Gateway Setup"
                  : order.paymentStatus === "COD_PENDING"
                    ? "Cash on Delivery (Pay on Delivery)"
                    : order.paymentStatus}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#252421]/60">
                Fulfillment Status
              </p>
              <p className="mt-1 font-medium text-[#252421]">
                {order.fulfillmentStatus}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xs uppercase tracking-[0.18em] text-[#252421]/65 mb-3">
              Items
            </h2>
            <ul className="divide-y divide-[#252421]/10 border-y border-[#252421]/10 text-sm">
              {order.items.map((item, idx) => (
                <li
                  key={`${item.productId}-${idx}`}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-medium text-[#252421]">{item.name}</p>
                    <p className="text-xs text-[#252421]/65">
                      Size: {item.size} &middot; Colour: {item.colour} &middot;
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <span>
                    {item.lineTotal !== null
                      ? formatPrice(item.lineTotal)
                      : "Price TBD"}
                  </span>
                </li>
              ))}
            </ul>
            <div className="pt-3 flex justify-between text-base font-medium text-[#252421]">
              <span>Order Total</span>
              <span>
                {order.totalAmount !== null
                  ? formatPrice(order.totalAmount)
                  : "Price TBD"}
              </span>
            </div>
          </div>

          <div className="text-sm text-[#252421]/80">
            <h2 className="text-xs uppercase tracking-[0.18em] text-[#252421]/65 mb-2">
              Shipping Address
            </h2>
            <p>{order.customerName}</p>
            <p>
              {order.shippingAddress.line1}
              {order.shippingAddress.line2
                ? `, ${order.shippingAddress.line2}`
                : ""}
            </p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state} &ndash;{" "}
              {order.shippingAddress.pinCode}
            </p>
            <p className="mt-1 text-xs text-[#252421]/65">
              Phone: {order.customerPhone} &middot; Email: {order.customerEmail}
            </p>
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="bg-[#252421] text-[#F9F7F3] px-6 py-3 text-xs uppercase tracking-[0.18em]"
            >
              Continue Shopping
            </Link>
            <Link
              href="/account"
              className="border border-[#252421]/30 px-6 py-3 text-xs uppercase tracking-[0.18em] text-[#252421]"
            >
              View Account Orders
            </Link>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
