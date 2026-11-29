"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
    hasUnpricedItems,
  } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#252421]/40 backdrop-blur-xs"
        onClick={closeCart}
      />
      <aside
        aria-label="Shopping Bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F9F7F3] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#252421]/12 px-6 py-5 bg-[#FFFFFF]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 stroke-[1.5] text-[#252421]" />
            <h2 className="font-serif text-xl tracking-[0.06em] text-[#252421]">
              Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="p-1.5 text-[#252421]/70 hover:text-[#252421]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <p className="font-serif text-2xl text-[#252421]">
                Your bag is empty
              </p>
              <p className="mt-2 text-sm text-[#252421]/65 max-w-xs">
                Explore our cotton, linen, rayon, and kaftan styles to add
                items to your bag.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="mt-6 bg-[#252421] text-[#F9F7F3] px-7 py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#252421]/90 transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#252421]/12">
              {items.map((item) => {
                const effectivePrice = item.discountedPrice ?? item.price;
                return (
                  <li key={item.key} className="py-4 flex gap-4">
                    <div className="w-20 shrink-0">
                      <MediaPlaceholder
                        imageUrl={item.imageUrl}
                        alt={item.name}
                        categoryLabel={item.categoryName}
                        placeholderTitle="REMY"
                        compact
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={closeCart}
                            className="font-serif text-base text-[#252421] hover:underline leading-snug"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#252421]/45 hover:text-[#252421] p-0.5"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-[#252421]/65">
                          Size: <span className="text-[#252421]">{item.size}</span>
                          {item.colour && item.colour !== "Default" && (
                            <>
                              {" · "}
                              <span>{item.colour}</span>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#252421]/20 bg-[#FFFFFF]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="px-2.5 py-1 text-[#252421] hover:bg-[#F4EFE8]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-3 text-xs font-medium text-[#252421]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="px-2.5 py-1 text-[#252421] hover:bg-[#F4EFE8]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <p className="text-sm font-medium text-[#252421]">
                          {effectivePrice !== null
                            ? formatPrice(effectivePrice * item.quantity)
                            : "Price TBD"}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#252421]/12 bg-[#FFFFFF] px-6 py-5 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="uppercase tracking-[0.14em] text-xs text-[#252421]/70">
                Subtotal
              </span>
              <span className="font-medium text-base text-[#252421]">
                {hasUnpricedItems || subtotal === null
                  ? "Price TBD (Phase 1)"
                  : formatPrice(subtotal)}
              </span>
            </div>
            {hasUnpricedItems && (
              <p className="text-xs text-[#252421]/65 leading-relaxed">
                Some items currently carry Phase 1 placeholder pricing. You may
                still review your selection and submit an order request at
                checkout.
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={closeCart}
                className="border border-[#252421] px-4 py-3 text-center text-xs uppercase tracking-[0.16em] text-[#252421] hover:bg-[#F4EFE8] transition-colors"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="bg-[#252421] px-4 py-3 text-center text-xs uppercase tracking-[0.16em] text-[#F9F7F3] hover:bg-[#252421]/90 transition-colors"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
