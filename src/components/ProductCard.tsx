"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Heart, Plus } from "lucide-react";
import type { Product } from "@/types";
import { formatPrice, getDiscountPercent } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const sizes = product.sizes.length > 0 ? product.sizes : ["M"];
  const [selectedSize, setSelectedSize] = useState<string>(sizes[0]);
  const [justAdded, setJustAdded] = useState(false);

  const primaryImage =
    product.images.find((img) => img.isPrimary) || product.images[0] || null;
  const savedInWishlist = isWishlisted(product.id);

  const theme = product.categorySlug?.includes("linen")
    ? "linen"
    : product.categorySlug?.includes("rayon")
      ? "rayon"
      : product.categorySlug?.includes("kaftan")
        ? "kaftan"
        : "cotton";

  const handleQuickAdd = (sizeOverride?: string) => {
    if (product.stock <= 0) return;
    const sizeToAdd = sizeOverride || selectedSize;
    if (sizeOverride) setSelectedSize(sizeOverride);
    addItem({
      productId: product.id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      categoryName: product.categoryShortLabel || product.categoryName || "REMY",
      price: product.price,
      discountedPrice: product.discountedPrice,
      size: sizeToAdd,
      colour: product.colours[0]?.name || "Default",
      quantity: 1,
      imageUrl: primaryImage?.url || null,
      placeholderLabel: product.categoryShortLabel || "REMY",
      stock: product.stock,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const hasDiscount =
    product.price !== null &&
    product.discountedPrice !== null &&
    product.discountedPrice < product.price;
  const discountPercent = getDiscountPercent(
    product.price,
    product.discountedPrice
  );

  return (
    <article className="group flex flex-col bg-[#FFFFFF] transition-transform duration-300">
      {/* Large 3:4 Image / Placeholder Area (Zero wireframe borders or artificial graphics) */}
      <div className="relative overflow-hidden bg-[#F4EFE8]">
        <Link href={`/products/${product.slug}`} className="block">
          <MediaPlaceholder
            imageUrl={primaryImage?.url || null}
            alt={primaryImage?.alt || product.name}
            categoryLabel={
              product.categoryShortLabel || product.categoryName || "REMY"
            }
            placeholderTitle={product.categoryShortLabel || "Collection"}
            theme={theme}
            fit="contain"
            hideTopLabels
          />
        </Link>

        {/* Top Left Tag */}
        {product.isBestseller && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 bg-[#FFFFFF]/95 px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px] uppercase tracking-[0.12em] font-medium text-[#252421]">
            Bestseller
          </span>
        )}

        {/* Top Right Wishlist Control */}
        <button
          type="button"
          onClick={() =>
            toggleWishlist({
              productId: product.id,
              slug: product.slug,
              name: product.name,
              categoryName:
                product.categoryShortLabel || product.categoryName || "REMY",
              price: product.price,
              discountedPrice: product.discountedPrice,
              imageUrl: primaryImage?.url || null,
            })
          }
          aria-label={
            savedInWishlist ? "Remove from wishlist" : "Save to wishlist"
          }
          className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[#FFFFFF]/95 flex items-center justify-center text-[#252421] hover:bg-[#E7D0CA] transition-colors shadow-xs"
        >
          <Heart
            className={`h-4 w-4 stroke-[1.6] ${
              savedInWishlist ? "fill-[#B66D59] text-[#B66D59]" : ""
            }`}
          />
        </button>

        {/* Desktop Hover Quick-Add Bar */}
        {product.stock > 0 && (
          <div className="hidden lg:block absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out bg-[#FFFFFF]/96 backdrop-blur-xs p-3 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-[11px] uppercase tracking-[0.12em] text-[#57534E]">
                Size
              </span>
              <div className="flex flex-wrap gap-1">
                {sizes.slice(0, 6).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleQuickAdd(sz)}
                    className={`px-2 py-0.5 text-xs uppercase transition-colors ${
                      selectedSize === sz
                        ? "bg-[#252421] text-[#FFFFFF] font-medium"
                        : "text-[#252421] hover:bg-[#F9F7F3]"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleQuickAdd()}
              className="w-full flex items-center justify-center gap-1.5 bg-[#252421] text-[#FFFFFF] py-2.5 text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#B66D59] transition-colors"
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added &middot; {selectedSize}
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  Quick Add &middot; {selectedSize}
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Crisp Typography & Readable Metadata (19-21px product title, 12-14px metadata) */}
      <div className="p-3.5 sm:p-5 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-[0.12em] text-[#57534E]">
          <span>{product.categoryShortLabel || product.categoryName}</span>
          {product.colours.length > 0 && (
            <div className="flex items-center gap-1.5">
              {product.colours.slice(0, 4).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="h-2.5 w-2.5 rounded-full border border-[#252421]/25"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="block remy-product-title text-[#252421] hover:text-[#B66D59] transition-colors"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            {hasDiscount ? (
              <>
                <span className="text-[15px] font-semibold text-[#252421]">
                  {formatPrice(product.discountedPrice)}
                </span>
                <span className="text-xs text-[#57534E] line-through">
                  {formatPrice(product.price)}
                </span>
                {discountPercent !== null && (
                  <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#B66D59]">
                    {discountPercent}% off
                  </span>
                )}
              </>
            ) : (
              <span className="text-[15px] font-medium text-[#252421]">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          <span className="hidden sm:inline text-xs text-[#57534E]">
            {sizes.length} sizes
          </span>
        </div>

        {/* Touch / Mobile Quick-Add Bar */}
        <div className="lg:hidden pt-2 flex items-center gap-1.5 sm:gap-2">
          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            aria-label={`Select size for ${product.name}`}
            className="bg-[#F9F7F3] border border-[#252421]/20 px-1.5 sm:px-2 py-2 text-[11px] sm:text-xs font-medium text-[#252421] focus:outline-none"
          >
            {sizes.map((sz) => (
              <option key={sz} value={sz}>
                {sz}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => handleQuickAdd()}
            disabled={product.stock <= 0}
            className="flex-1 whitespace-nowrap bg-[#252421] text-[#FFFFFF] px-2 py-2 text-[11px] sm:text-xs uppercase tracking-[0.1em] font-medium hover:bg-[#B66D59] disabled:opacity-45 transition-colors"
          >
            {product.stock <= 0 ? (
              "Sold Out"
            ) : justAdded ? (
              `Added (${selectedSize})`
            ) : (
              <>
                <span className="sm:hidden">Add</span>
                <span className="hidden sm:inline">Quick Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
