import React from "react";
import { getSiteSettings } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const settings = getSiteSettings();
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F3] text-[#252421]">
      <Navbar settings={settings} />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
