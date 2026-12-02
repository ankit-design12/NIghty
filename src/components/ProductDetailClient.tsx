"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  Heart,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import type { Product } from "@/types";
import {
  buildWhatsAppUrl,
  formatPrice,
  getDiscountPercent,
} from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { ProductCard } from "@/components/ProductCard";
import { SizeGuideModal } from "@/components/SizeGuideModal";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
  whatsappNumber: string;
}

export function ProductDetailClient({
  product,
  related,
  whatsappNumber,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem, closeCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const savedInWishlist = isWishlisted(product.id);

  const gallerySlots =
    product.images.length > 0
      ? product.images.map((img, i) => ({
          id: img.id,
          url: img.url,
          alt: img.alt || product.name,
          label:
            img.label ||
            (i === 0 ? "Front View" : i === 1 ? "Back View" : `Detail 0${i + 1}`),
        }))
      : [
          {
            id: "ph-1",
            url: null,
            alt: product.name,
            label: "Front View",
          },
          {
            id: "ph-2",
            url: null,
            alt: product.name,
            label: "Back View",
          },
          {
            id: "ph-3",
            url: null,
            alt: product.name,
            label: "Fabric Detail",
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes[0] || "M"
  );
  const [selectedColour, setSelectedColour] = useState<string>(
    product.colours[0]?.name || "Default"
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<
    "description" | "fabric" | "care" | null
  >("description");

  const theme = product.categorySlug?.includes("linen")
    ? "linen"
    : product.categorySlug?.includes("rayon")
      ? "rayon"
      : product.categorySlug?.includes("kaftan")
        ? "kaftan"
        : "cotton";

  const currentSlot = gallerySlots[activeIndex] || gallerySlots[0];
  const primaryImageUrl = product.images[0]?.url || null;

  const hasDiscount =
    product.price !== null &&
    product.discountedPrice !== null &&
    product.discountedPrice < product.price;
  const discountPercent = getDiscountPercent(
    product.price,
    product.discountedPrice
  );

  const handleSelectColour = (colourName: string, idx: number) => {
    setSelectedColour(colourName);
    if (product.images.length > 1) {
      const normalized = colourName.toLowerCase();
      const matchedIdx = product.images.findIndex((img) =>
        `${img.label} ${img.alt}`.toLowerCase().includes(normalized)
      );
      if (matchedIdx >= 0) {
        setActiveIndex(matchedIdx);
      } else if (idx < product.images.length) {
        setActiveIndex(idx);
      }
    }
  };

  const handleAddToCart = (redirectToCheckout = false) => {
    if (product.stock <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      categoryName: product.categoryShortLabel || product.categoryName || "REMY",
      price: product.price,
      discountedPrice: product.discountedPrice,
      size: selectedSize,
      colour: selectedColour,
      quantity,
      imageUrl: primaryImageUrl,
      placeholderLabel: product.categoryShortLabel || "REMY",
      stock: product.stock,
    });
    if (redirectToCheckout) {
      closeCart();
      router.push("/checkout");
    } else {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  const whatsappUrl = whatsappNumber
    ? buildWhatsAppUrl(
        whatsappNumber,
        `Hello REMY, I would like to enquire about ${product.name} (${product.sku}), Size: ${selectedSize}.`
      )
    : null;

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#57534E]"
      >
        <Link href="/" className="hover:text-[#252421]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#252421]">
          Shop
        </Link>
        {product.categorySlug && (
          <>
            <span>/</span>
            <Link
              href={`/shop?category=${product.categorySlug}`}
              className="hover:text-[#252421]"
            >
              {product.categoryName}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#252421] font-medium">{product.name}</span>
      </nav>

      {/* Proportional Two-Column PDP Layout (Gallery + Prominent Purchasing Column) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Balanced Gallery (capped cleanly so placeholder never dominates the page) */}
        <div className="lg:col-span-6">
          <div className="max-w-[540px] mx-auto lg:mx-0 space-y-4">
            <div className="relative bg-[#FFFFFF] border border-[#252421]/10">
              <MediaPlaceholder
                imageUrl={currentSlot.url}
                alt={currentSlot.alt}
                categoryLabel={
                  product.categoryShortLabel || product.categoryName || "REMY"
                }
                placeholderTitle={currentSlot.label}
                placeholderNote={product.sku}
                theme={theme}
                aspectClass="aspect-[4/4.6]"
                fit="contain"
                hoverZoom={false}
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom image"
                className="absolute bottom-4 right-4 z-20 bg-[#FFFFFF]/95 border border-[#252421]/20 px-3.5 py-2 text-xs uppercase tracking-[0.14em] font-medium text-[#252421] inline-flex items-center gap-1.5 hover:bg-[#252421] hover:text-[#FFFFFF] transition-colors"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Zoom
              </button>
            </div>

            {/* Thumbnail Navigation */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {gallerySlots.map((slot, idx) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`text-left border transition-all bg-[#FFFFFF] ${
                    activeIndex === idx
                      ? "border-[#252421] ring-1 ring-[#252421]"
                      : "border-[#252421]/12 opacity-75 hover:opacity-100"
                  }`}
                >
                  <MediaPlaceholder
                    imageUrl={slot.url}
                    alt={slot.alt}
                    categoryLabel={`0${idx + 1}`}
                    placeholderTitle={slot.label}
                    theme={theme}
                    aspectClass="aspect-[4/3]"
                    compact
                    hoverZoom={false}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Prominent Purchasing Column */}
        <div className="lg:col-span-6 space-y-7 bg-[#FFFFFF] p-6 sm:p-10 border border-[#252421]/10">
          <div className="border-b border-[#252421]/12 pb-6">
            <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-[0.16em] text-[#B66D59] font-medium">
              <span>{product.categoryName || "Nightwear"}</span>
              <span className="text-[#57534E]">SKU: {product.sku}</span>
            </div>

            <div className="mt-3 flex items-start justify-between gap-4">
              <h1 className="remy-collection-title text-[#252421]">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    categoryName:
                      product.categoryShortLabel ||
                      product.categoryName ||
                      "REMY",
                    price: product.price,
                    discountedPrice: product.discountedPrice,
                    imageUrl: primaryImageUrl,
                  })
                }
                aria-label={
                  savedInWishlist ? "Remove from wishlist" : "Save to wishlist"
                }
                className="shrink-0 p-2.5 border border-[#252421]/20 hover:border-[#252421] transition-colors"
              >
                <Heart
                  className={`h-4 w-4 ${
                    savedInWishlist
                      ? "fill-[#B66D59] text-[#B66D59]"
                      : "text-[#252421]"
                  }`}
                />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              {hasDiscount ? (
                <>
                  <span className="text-2xl sm:text-3xl font-medium text-[#252421]">
                    {formatPrice(product.discountedPrice)}
                  </span>
                  <span className="text-base text-[#57534E] line-through">
                    {formatPrice(product.price)}
                  </span>
                  {discountPercent !== null && (
                    <span className="text-xs uppercase tracking-[0.12em] bg-[#B66D59]/12 text-[#B66D59] px-2.5 py-1 font-semibold">
                      {discountPercent}% OFF
                    </span>
                  )}
                </>
              ) : (
                <span className="text-2xl font-medium text-[#252421]">
                  {formatPrice(product.price)}
                </span>
              )}
              {product.price === null && (
                <span className="text-xs uppercase tracking-[0.12em] bg-[#E7D0CA]/45 px-3 py-1 text-[#252421] font-medium">
                  Phase 1 Placeholder
                </span>
              )}
            </div>

            <p className="mt-3 text-xs uppercase tracking-[0.14em] text-[#747C61] font-medium">
              {product.stock > 0
                ? `In Stock · ${product.stock} available`
                : "Out of Stock"}
            </p>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-[0.14em] text-[#57534E]">
                Size:{" "}
                <strong className="text-[#252421]">{selectedSize}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-[#252421] underline underline-offset-4 hover:text-[#B66D59] transition-colors"
              >
                <Ruler className="h-3.5 w-3.5" />
                Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {(product.sizes.length > 0 ? product.sizes : ["M"]).map(
                (size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[54px] px-4 py-2.5 text-sm font-medium border transition-colors ${
                      selectedSize === size
                        ? "border-[#252421] bg-[#252421] text-[#FFFFFF]"
                        : "border-[#252421]/25 bg-[#F9F7F3] text-[#252421] hover:border-[#252421]"
                    }`}
                  >
                    {size}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Colour Variants */}
          {product.colours.length > 0 && (
            <div>
              <span className="block text-xs uppercase tracking-[0.14em] text-[#57534E] mb-3">
                Colour:{" "}
                <strong className="text-[#252421]">{selectedColour}</strong>
              </span>
              <div className="flex flex-wrap gap-3">
                {product.colours.map((col, idx) => (
                  <button
                    key={col.name}
                    type="button"
                    onClick={() => handleSelectColour(col.name, idx)}
                    title={col.name}
                    className={`flex items-center gap-2 border px-3.5 py-2 text-sm transition-colors ${
                      selectedColour === col.name
                        ? "border-[#252421] bg-[#F9F7F3] font-medium"
                        : "border-[#252421]/20 bg-[#FFFFFF] hover:border-[#252421]/60"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-[#252421]/25"
                      style={{ backgroundColor: col.hex }}
                    />
                    <span>{col.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-4 pt-1">
            <div className="flex items-center gap-5">
              <span className="text-xs uppercase tracking-[0.14em] text-[#57534E]">
                Quantity
              </span>
              <div className="inline-flex items-center border border-[#252421]/25 bg-[#F9F7F3]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-4 py-2.5 text-[#252421] hover:bg-[#E7D0CA]/40 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-5 text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(Math.max(1, product.stock), q + 1)
                    )
                  }
                  aria-label="Increase quantity"
                  className="px-4 py-2.5 text-[#252421] hover:bg-[#E7D0CA]/40 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                disabled={product.stock <= 0}
                className="flex items-center justify-center gap-2 border border-[#252421] bg-[#FFFFFF] px-6 py-4 text-xs uppercase tracking-[0.16em] font-medium text-[#252421] hover:bg-[#F9F7F3] disabled:opacity-45 transition-colors"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4 stroke-[1.6]" />
                    Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                disabled={product.stock <= 0}
                className="bg-[#252421] px-6 py-4 text-xs uppercase tracking-[0.16em] font-medium text-[#FFFFFF] hover:bg-[#B66D59] disabled:opacity-45 transition-colors"
              >
                Buy Now
              </button>
            </div>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 border border-[#747C61] bg-[#747C61]/12 px-5 py-3 text-xs uppercase tracking-[0.16em] font-medium text-[#252421] hover:bg-[#747C61]/22 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire on WhatsApp
              </a>
            ) : (
              <div className="bg-[#F9F7F3] border border-[#252421]/10 px-4 py-3 text-xs text-[#57534E] flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#747C61]" />
                <span>
                  WhatsApp customer enquiry activates once the store number is
                  configured in Admin Settings.
                </span>
              </div>
            )}
          </div>

          {/* Delivery Information Card */}
          <div className="bg-[#F9F7F3] border border-[#252421]/10 p-4 flex items-start gap-3 text-sm text-[#252421]/85">
            <Truck className="h-5 w-5 shrink-0 text-[#747C61] mt-0.5" />
            <div>
              <p className="font-medium text-[#252421]">
                Delivery &amp; Returns
              </p>
              <p className="text-xs sm:text-sm text-[#57534E] mt-1">
                Pan-India shipping across all PIN codes. See our{" "}
                <Link
                  href="/policies/shipping"
                  className="underline underline-offset-4 text-[#252421]"
                >
                  Shipping Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/policies/returns"
                  className="underline underline-offset-4 text-[#252421]"
                >
                  Return Policy
                </Link>
                .
              </p>
            </div>
          </div>

          {/* Specifications Accordions */}
          <div className="border-t border-[#252421]/12 divide-y divide-[#252421]/12">
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(
                    openAccordion === "description" ? null : "description"
                  )
                }
                className="w-full py-4 flex items-center justify-between text-xs uppercase tracking-[0.16em] font-medium text-[#252421]"
              >
                <span>Product Description</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-300 ${
                    openAccordion === "description" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "description" && (
                <p className="pb-5 text-sm sm:text-base text-[#57534E] leading-relaxed">
                  {product.description}
                </p>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(openAccordion === "fabric" ? null : "fabric")
                }
                className="w-full py-4 flex items-center justify-between text-xs uppercase tracking-[0.16em] font-medium text-[#252421]"
              >
                <span>Fabric &amp; Specifications</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-300 ${
                    openAccordion === "fabric" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "fabric" && (
                <p className="pb-5 text-sm sm:text-base text-[#57534E] leading-relaxed">
                  {product.fabric}
                </p>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(openAccordion === "care" ? null : "care")
                }
                className="w-full py-4 flex items-center justify-between text-xs uppercase tracking-[0.16em] font-medium text-[#252421]"
              >
                <span>Washing Instructions</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-300 ${
                    openAccordion === "care" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordion === "care" && (
                <p className="pb-5 text-sm sm:text-base text-[#57534E] leading-relaxed">
                  {product.washingInstructions}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Styles */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#252421]/12">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#B66D59]">
                From This Collection
              </p>
              <h2 className="mt-2 remy-collection-title text-[#252421]">
                Related Styles
              </h2>
            </div>
            <Link
              href={`/shop?category=${product.categorySlug || ""}`}
              className="text-sm font-medium text-[#252421] border-b border-[#252421] pb-1 hover:text-[#B66D59]"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#252421]/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-[#FFFFFF] p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoom"
              className="absolute top-3 right-3 z-20 bg-[#FFFFFF] border border-[#252421]/20 p-2 text-[#252421]"
            >
              <X className="h-4 w-4" />
            </button>
            <MediaPlaceholder
              imageUrl={currentSlot.url}
              alt={currentSlot.alt}
              categoryLabel={product.categoryShortLabel || "REMY"}
              placeholderTitle={currentSlot.label}
              placeholderNote={product.sku}
              theme={theme}
              fit="contain"
              hoverZoom={false}
            />
          </div>
        </div>
      )}

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        categoryName={product.categoryName}
      />
    </div>
  );
}
