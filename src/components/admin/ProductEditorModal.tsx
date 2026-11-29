"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type {
  Category,
  Product,
  ProductColour,
  ProductImage,
  ProductStatus,
} from "@/types";

interface ProductEditorModalProps {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: (product: Product) => void;
}

const STANDARD_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];

export function ProductEditorModal({
  product,
  categories,
  onClose,
  onSaved,
}: ProductEditorModalProps) {
  const isNew = !product;
  const [name, setName] = useState(product?.name || "");
  const [sku, setSku] = useState(product?.sku || "");
  const [categoryId, setCategoryId] = useState(
    product?.categoryId || categories[0]?.id || ""
  );
  const [priceStr, setPriceStr] = useState(
    product?.price !== null && product?.price !== undefined
      ? String(product.price)
      : ""
  );
  const [discountedStr, setDiscountedStr] = useState(
    product?.discountedPrice !== null && product?.discountedPrice !== undefined
      ? String(product.discountedPrice)
      : ""
  );
  const [stockStr, setStockStr] = useState(String(product?.stock ?? 10));
  const [status, setStatus] = useState<ProductStatus>(
    product?.status || "ACTIVE"
  );
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isBestseller, setIsBestseller] = useState(
    product?.isBestseller ?? false
  );
  const [isPlaceholder, setIsPlaceholder] = useState(
    product?.isPlaceholder ?? false
  );
  const [sizes, setSizes] = useState<string[]>(
    product?.sizes || ["S", "M", "L", "XL"]
  );
  const [customSize, setCustomSize] = useState("");
  const [colours, setColours] = useState<ProductColour[]>(
    product?.colours || [{ name: "Warm Ivory", hex: "#F9F7F3" }]
  );
  const [newColourName, setNewColourName] = useState("");
  const [newColourHex, setNewColourHex] = useState("#E7D0CA");
  const [description, setDescription] = useState(product?.description || "");
  const [fabric, setFabric] = useState(product?.fabric || "");
  const [washingInstructions, setWashingInstructions] = useState(
    product?.washingInstructions || ""
  );
  const [images, setImages] = useState<ProductImage[]>(product?.images || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const toggleSize = (sz: string) => {
    setSizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
    );
  };

  const addCustomSize = () => {
    const trimmed = customSize.trim();
    if (!trimmed || sizes.includes(trimmed)) return;
    setSizes((prev) => [...prev, trimmed]);
    setCustomSize("");
  };

  const addColour = () => {
    const trimmed = newColourName.trim();
    if (!trimmed) return;
    setColours((prev) => [...prev, { name: trimmed, hex: newColourHex }]);
    setNewColourName("");
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const uploaded: ProductImage[] = [];
      for (let i = 0; i < files.length; i++) {
        const fd = new FormData();
        fd.append("file", files[i]);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json()) as {
          id?: string;
          url?: string;
          error?: string;
        };
        if (!res.ok || !data.url) {
          throw new Error(data.error || "Failed to upload image.");
        }
        uploaded.push({
          id: data.id || `img-${Date.now()}-${i}`,
          url: data.url,
          alt: name || "REMY Nightwear",
          label: `View ${images.length + uploaded.length + 1}`,
          isPrimary: images.length === 0 && uploaded.length === 0,
          sortOrder: images.length + uploaded.length,
        });
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const setPrimaryImage = (id: string) => {
    setImages((prev) =>
      prev.map((img) => ({ ...img, isPrimary: img.id === id }))
    );
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setImages(copy.map((img, i) => ({ ...img, sortOrder: i })));
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const next = prev.filter((img) => img.id !== id);
      if (next.length > 0 && !next.some((i) => i.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true };
      }
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      categoryId,
      price: priceStr.trim() === "" ? null : Math.round(Number(priceStr)),
      discountedPrice:
        discountedStr.trim() === "" ? null : Math.round(Number(discountedStr)),
      stock: Math.max(0, Math.round(Number(stockStr) || 0)),
      status,
      isFeatured,
      isBestseller,
      isPlaceholder,
      sizes: sizes.length > 0 ? sizes : ["M"],
      colours,
      description,
      fabric,
      washingInstructions,
      images,
    };

    try {
      const res = await fetch(
        isNew ? "/api/admin/products" : `/api/admin/products/${product.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        setError(data.error || "Could not save product.");
        setSaving(false);
        return;
      }
      onSaved(data.product);
    } catch {
      setError("Network error while saving product.");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#252421]/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-[#F9F7F3] border border-[#252421]/20 w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 bg-[#FFFFFF] border-b border-[#252421]/12">
          <h2 className="font-serif text-2xl text-[#252421]">
            {isNew ? "Add New Product" : `Edit: ${product.name}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#252421]/60 hover:text-[#252421]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSave}
          className="flex-1 overflow-y-auto p-6 space-y-6"
        >
          {/* Product Photographs Upload Section */}
          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xs uppercase tracking-[0.18em] font-medium text-[#252421]">
                  Product Photographs
                </h3>
                <p className="text-xs text-[#252421]/65 mt-0.5">
                  Upload JPG, PNG, WebP, or AVIF photographs. Images are stored
                  independently of source code and replace Phase 1 placeholders
                  automatically.
                </p>
              </div>
              <label className="cursor-pointer inline-flex items-center gap-2 bg-[#252421] text-[#F9F7F3] px-4 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-[#252421]/90 shrink-0">
                <ImagePlus className="h-4 w-4" />
                {uploading ? "Uploading..." : "Upload Photos"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  disabled={uploading}
                  onChange={(e) => handleImageUpload(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            {images.length === 0 ? (
              <div className="border border-dashed border-[#252421]/25 bg-[#F9F7F3] p-6 text-center text-xs text-[#252421]/65">
                No photographs uploaded yet. Storefront will display REMY&apos;s
                neutral placeholder until photos are uploaded.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {images.map((img, idx) => (
                  <div
                    key={img.id}
                    className="border border-[#252421]/15 bg-[#F9F7F3] p-2 space-y-2"
                  >
                    <div className="aspect-[3/4] bg-[#F4EFE8] overflow-hidden relative">
                      <img
                        src={img.url}
                        alt={img.alt}
                        className="h-full w-full object-contain"
                      />
                      {img.isPrimary && (
                        <span className="absolute top-1.5 left-1.5 bg-[#252421] text-[#F9F7F3] px-2 py-0.5 text-[10px] uppercase tracking-wider">
                          Primary
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, -1)}
                          disabled={idx === 0}
                          title="Move left"
                          className="p-1 border border-[#252421]/20 disabled:opacity-30"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, 1)}
                          disabled={idx === images.length - 1}
                          title="Move right"
                          className="p-1 border border-[#252421]/20 disabled:opacity-30"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(img.id)}
                        title="Set as primary"
                        className={`p-1 border ${
                          img.isPrimary
                            ? "border-[#252421] bg-[#252421] text-[#F9F7F3]"
                            : "border-[#252421]/20"
                        }`}
                      >
                        <Star className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        title="Remove image"
                        className="p-1 border border-[#57534E]/50 text-[#252421]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Core Details */}
          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                Unique SKU / ID *
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. REMY-CTN-04"
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                Price (INR) — Leave blank for Price TBD
              </label>
              <input
                type="number"
                min="0"
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                placeholder="Price TBD"
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                Discounted Price (INR, Optional)
              </label>
              <input
                type="number"
                min="0"
                value={discountedStr}
                onChange={(e) => setDiscountedStr(e.target.value)}
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                value={stockStr}
                onChange={(e) => setStockStr(e.target.value)}
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                Product Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
              >
                <option value="ACTIVE">Active (Visible in Store)</option>
                <option value="DRAFT">Draft (Hidden)</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span>Featured Product</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBestseller}
                  onChange={(e) => setIsBestseller(e.target.checked)}
                />
                <span>Bestseller (Homepage)</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPlaceholder}
                  onChange={(e) => setIsPlaceholder(e.target.checked)}
                />
                <span>Phase 1 Placeholder Entry</span>
              </label>
            </div>
          </div>

          {/* Sizes & Colours */}
          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-5 space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-2">
                Available Sizes
              </label>
              <div className="flex flex-wrap gap-2">
                {STANDARD_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleSize(sz)}
                    className={`px-3 py-1.5 text-xs border ${
                      sizes.includes(sz)
                        ? "bg-[#252421] text-[#F9F7F3] border-[#252421]"
                        : "bg-[#F9F7F3] border-[#252421]/20"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
                {sizes
                  .filter((s) => !STANDARD_SIZES.includes(s))
                  .map((custom) => (
                    <button
                      key={custom}
                      type="button"
                      onClick={() => toggleSize(custom)}
                      className="px-3 py-1.5 text-xs border bg-[#252421] text-[#F9F7F3] border-[#252421]"
                    >
                      {custom} &times;
                    </button>
                  ))}
              </div>
              <div className="mt-3 flex gap-2 max-w-xs">
                <input
                  type="text"
                  value={customSize}
                  onChange={(e) => setCustomSize(e.target.value)}
                  placeholder="Add custom size"
                  className="flex-1 bg-[#F9F7F3] border border-[#252421]/20 px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addCustomSize}
                  className="border border-[#252421] px-3 py-1.5 text-xs uppercase"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#252421]/10">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-2">
                Colour Variants
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {colours.map((c, idx) => (
                  <span
                    key={`${c.name}-${idx}`}
                    className="inline-flex items-center gap-2 border border-[#252421]/20 bg-[#F9F7F3] px-3 py-1 text-xs"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-[#252421]/30"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                    <button
                      type="button"
                      onClick={() =>
                        setColours((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-[#252421]/60 hover:text-[#57534E]"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="color"
                  value={newColourHex}
                  onChange={(e) => setNewColourHex(e.target.value)}
                  className="h-8 w-10 border border-[#252421]/20 bg-transparent"
                />
                <input
                  type="text"
                  value={newColourName}
                  onChange={(e) => setNewColourName(e.target.value)}
                  placeholder="Colour name (e.g. Dusty Rose)"
                  className="bg-[#F9F7F3] border border-[#252421]/20 px-3 py-1.5 text-xs w-56"
                />
                <button
                  type="button"
                  onClick={addColour}
                  className="inline-flex items-center gap-1 border border-[#252421] px-3 py-1.5 text-xs uppercase"
                >
                  <Plus className="h-3 w-3" />
                  Add Colour
                </button>
              </div>
            </div>
          </div>

          {/* Descriptions */}
          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-5 space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                Product Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                Fabric Details
              </label>
              <textarea
                rows={2}
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/75 mb-1">
                Washing &amp; Care Instructions
              </label>
              <textarea
                rows={2}
                value={washingInstructions}
                onChange={(e) => setWashingInstructions(e.target.value)}
                className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#252421] bg-[#E7D0CA]/35 border border-[#57534E]/45 px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="border border-[#252421]/30 px-6 py-2.5 text-xs uppercase tracking-[0.16em]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="bg-[#252421] text-[#F9F7F3] px-7 py-2.5 text-xs uppercase tracking-[0.16em] disabled:opacity-50"
            >
              {saving ? "Saving..." : isNew ? "Create Product" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
