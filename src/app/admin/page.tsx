import React from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  getSiteSettings,
  listCategories,
  listCustomers,
  listNewsletterSubscribers,
  listOrders,
  listProducts,
} from "@/lib/db";
import { getRazorpayConfigStatus } from "@/lib/payments/razorpay";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/admin/login");
  }

  const { products } = listProducts({ status: "ALL", limit: 500 });
  const categories = listCategories();
  const orders = listOrders();
  const customers = listCustomers().filter((u) => u.role === "CUSTOMER");
  const subscribers = listNewsletterSubscribers();
  const settings = getSiteSettings();
  const razorpay = getRazorpayConfigStatus();

  return (
    <AdminDashboardClient
      initialProducts={products}
      initialCategories={categories}
      initialOrders={orders}
      initialCustomers={customers}
      initialSubscribers={subscribers}
      initialSettings={settings}
      razorpayConfigured={razorpay.configured}
      adminEmail={session.email}
    />
  );
}
