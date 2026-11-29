import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  listCategories,
  listCustomers,
  listNewsletterSubscribers,
  listOrders,
  listProducts,
} from "@/lib/db";
import { getRazorpayConfigStatus } from "@/lib/payments/razorpay";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { products, total: totalProducts } = listProducts({ status: "ALL", limit: 500 });
  const categories = listCategories();
  const orders = listOrders();
  const users = listCustomers();
  const subscribers = listNewsletterSubscribers();

  return NextResponse.json({
    stats: {
      totalProducts,
      activeProducts: products.filter((p) => p.status === "ACTIVE").length,
      placeholderProducts: products.filter((p) => p.isPlaceholder).length,
      totalCategories: categories.length,
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.fulfillmentStatus === "NEW").length,
      totalCustomers: users.filter((u) => u.role === "CUSTOMER").length,
      totalSubscribers: subscribers.length,
    },
    customers: users.filter((u) => u.role === "CUSTOMER"),
    subscribers,
    razorpay: getRazorpayConfigStatus(),
  });
}
