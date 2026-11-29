"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import type { SiteSettings } from "@/types";

interface NavbarProps {
  settings: SiteSettings;
}

export function Navbar({ settings }: NavbarProps) {
  const { totalCount, openCart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  const desktopLinks = [
    { label: "Home", href: "/", active: pathname === "/" },
    { label: "Shop", href: "/shop", active: pathname === "/shop" },
    {
      label: "Collections",
      href: "/collections",
      active: pathname.startsWith("/collections"),
    },
    { label: "About", href: "/about", active: pathname === "/about" },
  ];

  const mobileLinks = [
    { label: "Home", href: "/" },
    { label: "Shop All", href: "/shop" },
    { label: "Collections", href: "/collections" },
    { label: "Cotton Nighties", href: "/collections/cotton" },
    { label: "Linen Nighties", href: "/collections/linen" },
    { label: "Rayon Nighties", href: "/collections/rayon" },
    { label: "Kaftans", href: "/collections/kaftans" },
    { label: "About REMY", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-300 ${scrolled
        ? "bg-[#FFFFFF]/96 backdrop-blur-md border-b border-[#252421]/10"
        : "bg-[#F9F7F3]/95 backdrop-blur-xs border-b border-[#252421]/10"
        }`}
    >
      {/* Announcement Strip */}
      {settings.announcementEnabled && settings.announcementText && (
        <div className="bg-[#FFFFFF] text-[#252421]/80 border-b border-[#252421]/10 px-4 py-2 text-center text-xs tracking-[0.1em]">
          {settings.announcementText}
        </div>
      )}

      {/* Main Navigation (13-15px legible sans links + crisp Instrument Serif REMY wordmark) */}
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
        <div className="flex h-16 sm:h-[78px] items-center justify-between gap-4">
          {/* Mobile Menu Trigger */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 text-[#252421] hover:text-[#B66D59] transition-colors"
            >
              <Menu className="h-5 w-5 stroke-[1.6]" />
            </button>
          </div>

          {/* Wordmark */}
          <div className="flex items-center lg:flex-1">
            <Link
              href="/"
              className="font-serif text-3xl sm:text-[34px] tracking-[0.18em] text-[#252421] uppercase"
            >
              R<span className="italic">E</span>MY
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-9"
          >
            {desktopLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 text-[14px] tracking-[0.04em] transition-colors after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#B66D59] after:transition-all after:duration-300 ${item.active
                  ? "text-[#252421] font-medium after:w-full"
                  : "text-[#252421]/80 hover:text-[#252421] after:w-0 hover:after:w-full"
                  }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Shopping Utilities */}
          <div className="flex items-center justify-end gap-2 sm:gap-5 lg:flex-1">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search products"
              className="p-1.5 text-[#252421] hover:text-[#B66D59] transition-colors"
            >
              <Search className="h-[19px] w-[19px] stroke-[1.6]" />
            </button>

            <Link
              href="/account#wishlist"
              aria-label="Wishlist"
              className="hidden sm:inline-flex items-center gap-1 p-1.5 text-[#252421] hover:text-[#B66D59] transition-colors"
            >
              <Heart className="h-[19px] w-[19px] stroke-[1.6]" />
              {wishlistCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E7D0CA] px-1.5 text-[11px] font-medium text-[#252421]">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              aria-label="Account"
              className="p-1.5 text-[#252421] hover:text-[#B66D59] transition-colors"
            >
              <User className="h-[19px] w-[19px] stroke-[1.6]" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open shopping bag"
              className="relative flex items-center gap-1.5 p-1.5 text-[#252421] hover:text-[#B66D59] transition-colors"
            >
              <ShoppingBag className="h-[19px] w-[19px] stroke-[1.6]" />
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#252421] px-1.5 text-[11px] font-medium text-[#FFFFFF]">
                {totalCount}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#252421]/10 py-4">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-4 max-w-2xl mx-auto"
            >
              <Search className="h-4 w-4 text-[#57534E] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search cotton, linen, rayon, kaftans..."
                autoFocus
                className="w-full bg-transparent border-b border-[#252421]/25 py-2 text-base text-[#252421] placeholder:text-[#57534E] focus:outline-none focus:border-[#252421]"
              />
              <button
                type="submit"
                className="text-xs uppercase tracking-[0.14em] font-medium text-[#252421] hover:text-[#B66D59] shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1 text-[#57534E] hover:text-[#252421]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#252421]/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-full max-w-xs bg-[#F9F7F3] shadow-xl flex flex-col justify-between p-7 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#252421]/12">
                <span className="font-serif text-3xl tracking-[0.18em] text-[#252421]">
                  R<span className="italic">E</span>MY
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 text-[#252421]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form
                onSubmit={handleSearchSubmit}
                className="mt-6 flex gap-2 border-b border-[#252421]/20 pb-2"
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search nightwear..."
                  className="w-full bg-transparent text-sm text-[#252421] placeholder:text-[#57534E] focus:outline-none"
                />
                <button
                  type="submit"
                  className="text-xs uppercase tracking-[0.12em] font-medium text-[#252421]"
                >
                  Go
                </button>
              </form>

              <nav className="mt-6 flex flex-col">
                {mobileLinks.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-3.5 text-[15px] text-[#252421] hover:text-[#B66D59] border-b border-[#252421]/10"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="py-3.5 text-[15px] text-[#252421] border-b border-[#252421]/10"
                >
                  Account &amp; Wishlist ({wishlistCount})
                </Link>
              </nav>
            </div>

            <div className="pt-6 flex items-center justify-between text-xs text-[#57534E]">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="underline underline-offset-4 hover:text-[#252421]"
              >
                Admin Portal
              </Link>
              <span>REMY</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
