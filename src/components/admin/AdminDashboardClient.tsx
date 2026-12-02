"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
  Users,
} from "lucide-react";
import type {
  Category,
  FulfillmentStatus,
  Order,
  PaymentStatus,
  Product,
  SiteSettings,
  UserSummary,
} from "@/types";
import { formatPrice } from "@/lib/format";
import { ProductEditorModal } from "@/components/admin/ProductEditorModal";

interface AdminDashboardClientProps {
  initialProducts: Product[];
  initialCategories: Category[];
  initialOrders: Order[];
  initialCustomers: UserSummary[];
  initialSubscribers: { id: string; email: string; createdAt: string }[];
  initialSettings: SiteSettings;
  razorpayConfigured: boolean;
  adminEmail: string;
}

type TabKey =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "settings";

export function AdminDashboardClient({
  initialProducts,
  initialCategories,
  initialOrders,
  initialCustomers,
  initialSubscribers,
  initialSettings,
  razorpayConfigured,
  adminEmail,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("products");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  const [productSearch, setProductSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null | "NEW">(
    null
  );

  // Category creation state
  const [catName, setCatName] = useState("");
  const [catShort, setCatShort] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catError, setCatError] = useState("");

  // Settings save feedback
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState("");

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleProductSaved = (saved: Product) => {
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
    setEditingProduct(null);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const toggleProductFlag = async (
    product: Product,
    field: "isFeatured" | "isBestseller"
  ) => {
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !product[field] }),
    });
    if (res.ok) {
      const data = (await res.json()) as { product: Product };
      handleProductSaved(data.product);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError("");
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: catName,
        shortLabel: catShort || catName,
        description: catDesc,
      }),
    });
    const data = (await res.json()) as { category?: Category; error?: string };
    if (!res.ok || !data.category) {
      setCatError(data.error || "Failed to add category.");
      return;
    }
    setCategories((prev) => [...prev, data.category!]);
    setCatName("");
    setCatShort("");
    setCatDesc("");
  };

  const handleCategoryImageUpload = async (
    categoryId: string,
    file: File | undefined
  ) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const upRes = await fetch("/api/admin/upload", {
      method: "POST",
      body: fd,
    });
    const upData = (await upRes.json()) as { url?: string };
    if (!upRes.ok || !upData.url) return;

    const patchRes = await fetch(`/api/admin/categories/${categoryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageUrl: upData.url }),
    });
    if (patchRes.ok) {
      const { category } = (await patchRes.json()) as { category: Category };
      setCategories((prev) =>
        prev.map((c) => (c.id === category.id ? category : c))
      );
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setCatError("");
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setCatError(data.error || "Cannot delete category.");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const handleOrderStatusChange = async (
    orderId: string,
    updates: {
      fulfillmentStatus?: FulfillmentStatus;
      paymentStatus?: PaymentStatus;
    }
  ) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const { order } = (await res.json()) as { order: Order };
      setOrders((prev) => prev.map((o) => (o.id === order.id ? order : o)));
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    setSettingsMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      const data = (await res.json()) as { settings: SiteSettings };
      setSettings(data.settings);
      setSettingsMsg("Storefront content & settings saved.");
    } else {
      setSettingsMsg("Unable to save settings.");
    }
    setSettingsSaving(false);
  };

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.categoryName || "").toLowerCase().includes(q)
    );
  });

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    {
      key: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      key: "products",
      label: `Products (${products.length})`,
      icon: <Package className="h-4 w-4" />,
    },
    {
      key: "categories",
      label: `Categories (${categories.length})`,
      icon: <FolderOpen className="h-4 w-4" />,
    },
    {
      key: "orders",
      label: `Orders (${orders.length})`,
      icon: <ShoppingBag className="h-4 w-4" />,
    },
    {
      key: "customers",
      label: "Customers & Mailing",
      icon: <Users className="h-4 w-4" />,
    },
    {
      key: "settings",
      label: "Storefront Content",
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F9F7F3] text-[#252421]">
      {/* Top Admin Header */}
      <header className="bg-[#FFFFFF] border-b border-[#252421]/12 px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="font-serif text-2xl tracking-[0.25em] text-[#252421]">
            REMY
          </span>
          <span className="text-[11px] uppercase tracking-[0.18em] bg-[#F4EFE8] px-2.5 py-1">
            Admin Workspace
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="hidden sm:inline text-[#252421]/65">
            {adminEmail}
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 border border-[#252421]/25 px-3.5 py-2 uppercase tracking-[0.14em] hover:bg-[#F4EFE8]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 border border-[#252421]/25 px-3.5 py-2 uppercase tracking-[0.14em] hover:bg-[#252421] hover:text-[#F9F7F3]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-1">
          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex items-center gap-2.5 px-4 py-3 text-xs uppercase tracking-[0.14em] whitespace-nowrap text-left transition-colors ${
                  tab === item.key
                    ? "bg-[#252421] text-[#F9F7F3]"
                    : "text-[#252421]/80 hover:bg-[#F4EFE8]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Panel */}
        <main className="lg:col-span-9 space-y-6">
          {/* OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl text-[#252421]">
                Store Overview
              </h1>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-[#FFFFFF] border border-[#252421]/12 p-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#252421]/60">
                    Total Products
                  </p>
                  <p className="mt-2 font-serif text-3xl">{products.length}</p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#252421]/12 p-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#252421]/60">
                    With Photos
                  </p>
                  <p className="mt-2 font-serif text-3xl">
                    {products.filter((p) => p.images.length > 0).length}
                  </p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#252421]/12 p-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#252421]/60">
                    Orders
                  </p>
                  <p className="mt-2 font-serif text-3xl">{orders.length}</p>
                </div>
                <div className="bg-[#FFFFFF] border border-[#252421]/12 p-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#252421]/60">
                    Subscribers
                  </p>
                  <p className="mt-2 font-serif text-3xl">
                    {initialSubscribers.length}
                  </p>
                </div>
              </div>

              <div className="bg-[#FFFFFF] border border-[#252421]/12 p-6 space-y-2 text-sm">
                <h2 className="font-serif text-xl text-[#252421]">
                  Phase 2 Readiness Checklist
                </h2>
                <p className="text-[#252421]/75">
                  Payment Gateway (Razorpay):{" "}
                  <strong>
                    {razorpayConfigured
                      ? "Configured"
                      : "Pending API Keys (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET)"}
                  </strong>
                </p>
                <p className="text-[#252421]/75">
                  WhatsApp Enquiry Number:{" "}
                  <strong>
                    {settings.whatsappNumber || "Not yet configured"}
                  </strong>
                </p>
                <p className="text-[#252421]/75">
                  Placeholder Products Remaining:{" "}
                  <strong>
                    {products.filter((p) => p.isPlaceholder).length} of{" "}
                    {products.length}
                  </strong>
                </p>
              </div>
            </div>
          )}

          {/* PRODUCTS MANAGER */}
          {tab === "products" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl text-[#252421]">
                    Products &amp; Images
                  </h1>
                  <p className="text-xs text-[#252421]/65 mt-1">
                    Add products, upload real Phase 2 photographs, update
                    prices, sizes, variants, and stock.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingProduct("NEW")}
                  className="inline-flex items-center gap-2 bg-[#252421] text-[#F9F7F3] px-5 py-3 text-xs uppercase tracking-[0.16em] shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </button>
              </div>

              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Filter by product name, SKU, or category..."
                className="w-full bg-[#FFFFFF] border border-[#252421]/20 px-4 py-2.5 text-sm"
              />

              <div className="bg-[#FFFFFF] border border-[#252421]/12 overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-[#252421]/12 text-[11px] uppercase tracking-[0.16em] text-[#252421]/60 bg-[#F9F7F3]">
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Stock</th>
                      <th className="py-3 px-4">Flags</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#252421]/10">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F9F7F3]/60">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-10 bg-[#F4EFE8] border border-[#252421]/15 shrink-0 flex items-center justify-center overflow-hidden text-[10px]">
                              {p.images[0]?.url ? (
                                <img
                                  src={p.images[0].url}
                                  alt={p.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                "PH"
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-[#252421]">
                                {p.name}
                              </p>
                              <p className="text-xs text-[#252421]/60">
                                {p.sku} &middot; {p.images.length} photo(s)
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {p.categoryName}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {formatPrice(p.discountedPrice ?? p.price)}
                        </td>
                        <td className="py-3.5 px-4 text-xs">{p.stock}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleProductFlag(p, "isFeatured")}
                              className={`px-2 py-0.5 text-[10px] uppercase tracking-wider border ${
                                p.isFeatured
                                  ? "bg-[#252421] text-[#F9F7F3] border-[#252421]"
                                  : "border-[#252421]/20 text-[#252421]/60"
                              }`}
                            >
                              Featured
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                toggleProductFlag(p, "isBestseller")
                              }
                              className={`px-2 py-0.5 text-[10px] uppercase tracking-wider border ${
                                p.isBestseller
                                  ? "bg-[#E7D0CA]/60 text-[#252421] border-[#252421]/40"
                                  : "border-[#252421]/20 text-[#252421]/60"
                              }`}
                            >
                              Bestseller
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(p)}
                            className="border border-[#252421]/25 px-3 py-1 text-xs uppercase tracking-wider hover:bg-[#252421] hover:text-[#F9F7F3]"
                          >
                            Edit / Photos
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            aria-label="Delete product"
                            className="border border-[#57534E]/45 text-[#252421] p-1.5 hover:bg-[#E7D0CA]/35 align-middle"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CATEGORIES MANAGER */}
          {tab === "categories" && (
            <div className="space-y-6">
              <h1 className="font-serif text-3xl text-[#252421]">Categories</h1>

              <form
                onSubmit={handleCreateCategory}
                className="bg-[#FFFFFF] border border-[#252421]/12 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="e.g. Modal Nighties"
                    className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                    Short Nav Label
                  </label>
                  <input
                    type="text"
                    value={catShort}
                    onChange={(e) => setCatShort(e.target.value)}
                    placeholder="e.g. Modal"
                    className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#252421] text-[#F9F7F3] px-5 py-2.5 text-xs uppercase tracking-[0.16em]"
                >
                  Add Category
                </button>
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Category description..."
                    className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                  />
                </div>
              </form>

              {catError && <p className="text-xs text-[#252421]">{catError}</p>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((c) => (
                  <div
                    key={c.id}
                    className="bg-[#FFFFFF] border border-[#252421]/12 p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-2xl">{c.name}</h3>
                        <p className="text-xs text-[#252421]/60">
                          Slug: {c.slug} &middot; {c.productCount ?? 0} active
                          products
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(c.id)}
                        className="text-xs text-[#252421] underline"
                      >
                        Delete
                      </button>
                    </div>
                    <p className="text-xs text-[#252421]/75">{c.description}</p>
                    <div className="pt-2 flex items-center justify-between border-t border-[#252421]/10 text-xs">
                      <span>
                        {c.imageUrl
                          ? "Collection cover uploaded"
                          : "Using neutral placeholder"}
                      </span>
                      <label className="cursor-pointer border border-[#252421]/25 px-3 py-1.5 uppercase tracking-wider hover:bg-[#F4EFE8]">
                        Upload Cover
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleCategoryImageUpload(c.id, e.target.files?.[0])
                          }
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ORDERS MANAGER */}
          {tab === "orders" && (
            <div className="space-y-5">
              <h1 className="font-serif text-3xl text-[#252421]">
                Orders Management
              </h1>
              {orders.length === 0 ? (
                <div className="bg-[#FFFFFF] border border-[#252421]/12 p-8 text-sm text-[#252421]/70">
                  No orders have been placed yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-[#FFFFFF] border border-[#252421]/12 p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#252421]/10 pb-4">
                        <div>
                          <p className="font-serif text-xl text-[#252421]">
                            {order.orderNumber}
                          </p>
                          <p className="text-xs text-[#252421]/70">
                            {order.customerName} &middot; {order.customerEmail}{" "}
                            &middot; {order.customerPhone}
                          </p>
                          <p className="text-xs text-[#252421]/60 mt-1">
                            {order.shippingAddress.line1},{" "}
                            {order.shippingAddress.city},{" "}
                            {order.shippingAddress.state} -{" "}
                            {order.shippingAddress.pinCode}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs">
                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-[#252421]/60 mb-1">
                              Fulfillment
                            </label>
                            <select
                              value={order.fulfillmentStatus}
                              onChange={(e) =>
                                handleOrderStatusChange(order.id, {
                                  fulfillmentStatus: e.target
                                    .value as FulfillmentStatus,
                                })
                              }
                              className="bg-[#F9F7F3] border border-[#252421]/20 px-2.5 py-1.5"
                            >
                              {[
                                "NEW",
                                "CONFIRMED",
                                "PACKED",
                                "SHIPPED",
                                "DELIVERED",
                                "CANCELLED",
                              ].map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-[#252421]/60 mb-1">
                              Payment
                            </label>
                            <select
                              value={order.paymentStatus}
                              onChange={(e) =>
                                handleOrderStatusChange(order.id, {
                                  paymentStatus: e.target
                                    .value as PaymentStatus,
                                })
                              }
                              className="bg-[#F9F7F3] border border-[#252421]/20 px-2.5 py-1.5"
                            >
                              {[
                                "PENDING_GATEWAY",
                                "AWAITING_PAYMENT",
                                "COD_PENDING",
                                "PAID",
                                "FAILED",
                              ].map((ps) => (
                                <option key={ps} value={ps}>
                                  {ps}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="text-xs space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>
                              {item.name} ({item.size}, {item.colour}) &times;{" "}
                              {item.quantity}
                            </span>
                            <span>
                              {item.lineTotal !== null
                                ? formatPrice(item.lineTotal)
                                : "Price TBD"}
                            </span>
                          </div>
                        ))}
                        <div className="pt-2 border-t border-[#252421]/10 flex justify-between font-medium text-sm">
                          <span>Total</span>
                          <span>
                            {order.totalAmount !== null
                              ? formatPrice(order.totalAmount)
                              : "Price TBD"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CUSTOMERS & SUBSCRIBERS */}
          {tab === "customers" && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-3xl text-[#252421] mb-4">
                  Customers ({initialCustomers.length})
                </h1>
                <div className="bg-[#FFFFFF] border border-[#252421]/12 p-5">
                  {initialCustomers.length === 0 ? (
                    <p className="text-sm text-[#252421]/65">
                      No registered customer accounts yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#252421]/10 text-sm">
                      {initialCustomers.map((c) => (
                        <li key={c.id} className="py-3 flex justify-between">
                          <span>
                            <strong>{c.name}</strong> ({c.email})
                          </span>
                          <span className="text-xs text-[#252421]/60">
                            {c.phone || "No phone"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div>
                <h2 className="font-serif text-2xl text-[#252421] mb-4">
                  Newsletter Subscribers ({initialSubscribers.length})
                </h2>
                <div className="bg-[#FFFFFF] border border-[#252421]/12 p-5">
                  {initialSubscribers.length === 0 ? (
                    <p className="text-sm text-[#252421]/65">
                      No newsletter subscribers yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#252421]/10 text-sm">
                      {initialSubscribers.map((s) => (
                        <li key={s.id} className="py-2.5 flex justify-between">
                          <span>{s.email}</span>
                          <span className="text-xs text-[#252421]/60">
                            {new Date(s.createdAt).toLocaleDateString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STOREFRONT CONTENT & SETTINGS */}
          {tab === "settings" && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="font-serif text-3xl text-[#252421]">
                  Storefront Content &amp; Contact Settings
                </h1>
                <button
                  type="submit"
                  disabled={settingsSaving}
                  className="bg-[#252421] text-[#F9F7F3] px-6 py-2.5 text-xs uppercase tracking-[0.16em]"
                >
                  {settingsSaving ? "Saving..." : "Save Settings"}
                </button>
              </div>

              {settingsMsg && (
                <p className="text-xs bg-[#F4EFE8] border border-[#252421]/20 px-4 py-2.5">
                  {settingsMsg}
                </p>
              )}

              <div className="bg-[#FFFFFF] border border-[#252421]/12 p-6 space-y-4">
                <h2 className="font-serif text-xl">
                  Homepage Promotional &amp; Editorial Content
                </h2>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={settings.announcementEnabled}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        announcementEnabled: e.target.checked,
                      })
                    }
                  />
                  <span>Show Top Announcement Bar</span>
                </label>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                    Announcement Bar Text
                  </label>
                  <input
                    type="text"
                    value={settings.announcementText}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        announcementText: e.target.value,
                      })
                    }
                    className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                      Hero Headline
                    </label>
                    <input
                      type="text"
                      value={settings.heroHeadline}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          heroHeadline: e.target.value,
                        })
                      }
                      className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                      Hero CTA Label
                    </label>
                    <input
                      type="text"
                      value={settings.heroCtaLabel}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          heroCtaLabel: e.target.value,
                        })
                      }
                      className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                    Hero Supporting Text
                  </label>
                  <input
                    type="text"
                    value={settings.heroSubtext}
                    onChange={(e) =>
                      setSettings({ ...settings, heroSubtext: e.target.value })
                    }
                    className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                    Brand Intro Title
                  </label>
                  <input
                    type="text"
                    value={settings.brandIntroTitle}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        brandIntroTitle: e.target.value,
                      })
                    }
                    className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                    Brand Intro Copy
                  </label>
                  <textarea
                    rows={3}
                    value={settings.brandIntroBody}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        brandIntroBody: e.target.value,
                      })
                    }
                    className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="bg-[#FFFFFF] border border-[#252421]/12 p-6 space-y-4">
                <h2 className="font-serif text-xl">
                  WhatsApp, Contact &amp; Social Media Links
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                      WhatsApp Business Number (with country code)
                    </label>
                    <input
                      type="text"
                      value={settings.whatsappNumber}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          whatsappNumber: e.target.value,
                        })
                      }
                      placeholder="e.g. 9198XXXXXXXX"
                      className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={settings.contactEmail}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          contactEmail: e.target.value,
                        })
                      }
                      className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                      Business / Studio Address
                    </label>
                    <input
                      type="text"
                      value={settings.businessAddress}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          businessAddress: e.target.value,
                        })
                      }
                      className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={settings.instagramUrl}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          instagramUrl: e.target.value,
                        })
                      }
                      className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#252421]/70 mb-1">
                      Facebook URL
                    </label>
                    <input
                      type="url"
                      value={settings.facebookUrl}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          facebookUrl: e.target.value,
                        })
                      }
                      className="w-full bg-[#F9F7F3] border border-[#252421]/20 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            </form>
          )}
        </main>
      </div>

      {editingProduct !== null && (
        <ProductEditorModal
          product={editingProduct === "NEW" ? null : editingProduct}
          categories={categories}
          onClose={() => setEditingProduct(null)}
          onSaved={handleProductSaved}
        />
      )}
    </div>
  );
}
