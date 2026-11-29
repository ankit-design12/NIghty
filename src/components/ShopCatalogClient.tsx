"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";

interface ShopCatalogClientProps {
  initialProducts: Product[];
  categories: Category[];
  initialCategory?: string;
  initialQuery?: string;
  hideHeader?: boolean;
}

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];

export function ShopCatalogClient({
  initialProducts,
  categories,
  initialCategory = "all",
  initialQuery = "",
  hideHeader = false,
}: ShopCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get("category") || initialCategory
  );
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>(
    searchParams.get("q") || initialQuery
  );
  const [sortBy, setSortBy] = useState<
    "featured" | "newest" | "price_asc" | "price_desc" | "name_asc"
  >("featured");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [minPrice, setMinPrice] = useState<string>("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const selectCategory = (slug: string) => {
    setSelectedCategory(slug);
    if (!hideHeader) {
      const params = new URLSearchParams();
      if (slug !== "all") params.set("category", slug);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      const qs = params.toString();
      router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;

    const filtered = initialProducts.filter((p) => {
      if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) {
        return false;
      }
      if (selectedSize !== "all" && !p.sizes.includes(selectedSize)) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.description} ${p.fabric} ${p.sku} ${p.categoryName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const effectivePrice = p.discountedPrice ?? p.price;
      if (min !== null && !Number.isNaN(min)) {
        if (effectivePrice === null || effectivePrice < min) return false;
      }
      if (max !== null && !Number.isNaN(max)) {
        if (effectivePrice === null || effectivePrice > max) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "newest") {
        return b.createdAt.localeCompare(a.createdAt);
      }
      if (sortBy === "name_asc") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "price_asc") {
        const pa = a.discountedPrice ?? a.price;
        const pb = b.discountedPrice ?? b.price;
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pa - pb;
      }
      if (sortBy === "price_desc") {
        const pa = a.discountedPrice ?? a.price;
        const pb = b.discountedPrice ?? b.price;
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return pb - pa;
      }
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [
    initialProducts,
    selectedCategory,
    selectedSize,
    searchQuery,
    sortBy,
    minPrice,
    maxPrice,
  ]);

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  return (
    <div className="bg-[#F9F7F3]">
      {/* Compact Editorial Shop Header (customers reach products quickly) */}
      {!hideHeader && (
        <section className="bg-[#FFFFFF] border-b border-[#252421]/10">
          <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-10 sm:py-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#B66D59]">
                  REMY Catalogue
                </p>
                <h1 className="remy-section-title text-[#252421]">
                  {activeCategoryObj
                    ? activeCategoryObj.name
                    : "Shop All Nightwear"}
                </h1>
                <p className="text-base text-[#57534E] max-w-xl">
                  {activeCategoryObj
                    ? activeCategoryObj.description
                    : "Cotton, linen, rayon nighties and relaxed kaftans crafted for everyday comfort."}
                </p>
              </div>
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-medium text-[#252421] border-b border-[#252421] pb-1 hover:text-[#B66D59] hover:border-[#B66D59] self-start md:self-auto"
              >
                Explore Collections
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Main Filterable Product Grid */}
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-10 sm:py-14">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8 pb-5 border-b border-[#252421]/12">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => selectCategory("all")}
              className={`pb-1.5 text-[14px] transition-colors border-b-2 ${
                selectedCategory === "all"
                  ? "border-[#252421] text-[#252421] font-medium"
                  : "border-transparent text-[#57534E] hover:text-[#252421]"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectCategory(cat.slug)}
                className={`pb-1.5 text-[14px] transition-colors border-b-2 ${
                  selectedCategory === cat.slug
                    ? "border-[#252421] text-[#252421] font-medium"
                    : "border-transparent text-[#57534E] hover:text-[#252421]"
                }`}
              >
                {cat.shortLabel}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-[#57534E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search styles..."
                aria-label="Search products"
                className="w-full bg-transparent border-b border-[#252421]/25 pl-6 pr-6 py-2 text-sm text-[#252421] placeholder:text-[#57534E] focus:outline-none focus:border-[#252421]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#252421]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-2 border border-[#252421]/25 bg-[#FFFFFF] px-4 py-2 text-xs uppercase tracking-[0.14em] font-medium text-[#252421] hover:bg-[#E7D0CA]/35 transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filter
            </button>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as
                    | "featured"
                    | "newest"
                    | "price_asc"
                    | "price_desc"
                    | "name_asc"
                )
              }
              aria-label="Sort products"
              className="bg-[#FFFFFF] border border-[#252421]/25 px-3 py-2 text-xs uppercase tracking-[0.12em] font-medium text-[#252421] focus:outline-none focus:border-[#252421]"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Size & Price Filter Drawer */}
        {filtersOpen && (
          <div className="mb-10 bg-[#FFFFFF] p-6 space-y-5 border border-[#252421]/12">
            <div>
              <span className="block text-xs uppercase tracking-[0.14em] font-medium text-[#57534E] mb-3">
                Filter by Size
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSize("all")}
                  className={`px-3.5 py-1.5 text-xs font-medium border ${
                    selectedSize === "all"
                      ? "bg-[#252421] text-[#FFFFFF] border-[#252421]"
                      : "bg-[#F9F7F3] text-[#252421] border-[#252421]/15"
                  }`}
                >
                  All Sizes
                </button>
                {SIZE_OPTIONS.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3.5 py-1.5 text-xs font-medium border ${
                      selectedSize === sz
                        ? "bg-[#252421] text-[#FFFFFF] border-[#252421]"
                        : "bg-[#F9F7F3] text-[#252421] border-[#252421]/15"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-5 pt-3 border-t border-[#252421]/10">
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#57534E] mb-1.5">
                  Min Price (INR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="e.g. 800"
                  className="w-36 bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm text-[#252421] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#57534E] mb-1.5">
                  Max Price (INR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="e.g. 3000"
                  className="w-36 bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm text-[#252421] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("");
                  setSelectedSize("all");
                }}
                className="text-xs uppercase tracking-[0.14em] font-medium text-[#252421] border-b border-[#252421] pb-1"
              >
                Reset Filters
              </button>
            </div>
          </div>
        )}

        {/* Item Count */}
        <div className="mb-7 text-xs uppercase tracking-[0.14em] text-[#57534E]">
          {filteredProducts.length}{" "}
          {filteredProducts.length === 1 ? "piece" : "pieces"}
          {selectedSize !== "all" ? ` · Size ${selectedSize}` : ""}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-14 text-center">
            <p className="font-serif text-3xl text-[#252421]">
              No matching styles found
            </p>
            <p className="mt-2 text-base text-[#57534E]">
              Clear your search, size, or price filters to browse the full REMY
              collection.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setMinPrice("");
                setMaxPrice("");
                setSelectedSize("all");
                selectCategory("all");
              }}
              className="mt-7 bg-[#252421] text-[#FFFFFF] px-7 py-3 text-xs uppercase tracking-[0.16em] font-medium"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-7">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
