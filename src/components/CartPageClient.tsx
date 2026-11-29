"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";

export default function CartPageClient() {
  const {
    items,
    updateQuantity,
    removeItem,
    subtotal,
    hasUnpricedItems,
    clearCart,
  } = useCart();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-[#252421]/12 pb-6 mb-8 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#252421]/60">
            REMY Bag
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-light text-[#252421]">
            Your Shopping Bag
          </h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs uppercase tracking-[0.16em] text-[#252421]/65 underline underline-offset-4 hover:text-[#252421]"
          >
            Clear Bag
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#252421]/12 p-12 text-center">
          <p className="font-serif text-2xl text-[#252421]">
            Your shopping bag is currently empty.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-[#252421] text-[#F9F7F3] px-8 py-3 text-xs uppercase tracking-[0.18em]"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#252421]/12 divide-y divide-[#252421]/12">
            {items.map((item) => {
              const unitPrice = item.discountedPrice ?? item.price;
              return (
                <div
                  key={item.key}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5"
                >
                  <div className="w-24 shrink-0">
                    <MediaPlaceholder
                      imageUrl={item.imageUrl}
                      alt={item.name}
                      categoryLabel={item.categoryName}
                      placeholderTitle="REMY"
                      compact
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          className="font-serif text-xl text-[#252421] hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs text-[#252421]/65">
                          SKU: {item.sku} &middot; Size: {item.size}
                          {item.colour && item.colour !== "Default"
                            ? ` · Colour: ${item.colour}`
                            : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label="Remove item"
                        className="text-[#252421]/50 hover:text-[#252421]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#252421]/20">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity - 1)
                          }
                          className="px-3 py-1.5 hover:bg-[#F4EFE8]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-4 text-sm">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity + 1)
                          }
                          className="px-3 py-1.5 hover:bg-[#F4EFE8]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-base font-medium text-[#252421]">
                        {unitPrice !== null
                          ? formatPrice(unitPrice * item.quantity)
                          : "Price TBD"}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4">
            <div className="bg-[#FFFFFF] border border-[#252421]/12 p-6 space-y-5">
              <h2 className="font-serif text-2xl text-[#252421]">
                Order Summary
              </h2>
              <div className="space-y-2.5 text-sm border-y border-[#252421]/12 py-4">
                <div className="flex justify-between">
                  <span className="text-[#252421]/70">Subtotal</span>
                  <span>
                    {hasUnpricedItems || subtotal === null
                      ? "Price TBD"
                      : formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#252421]/70">Shipping</span>
                  <span>Calculated at dispatch</span>
                </div>
              </div>
              <Link
                href="/checkout"
                className="block w-full bg-[#252421] text-[#F9F7F3] py-3.5 text-center text-xs uppercase tracking-[0.18em] hover:bg-[#252421]/90"
              >
                Proceed to Checkout
              </Link>
              <Link
                href="/shop"
                className="block w-full text-center text-xs uppercase tracking-[0.16em] text-[#252421]/75 underline underline-offset-4"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
