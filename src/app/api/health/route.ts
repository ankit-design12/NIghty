import { NextResponse } from "next/server";
import { listCategories } from "@/lib/db";
import { getRazorpayConfigStatus } from "@/lib/payments/razorpay";

export async function GET() {
  const categories = listCategories();
  return NextResponse.json({
    status: "ok",
    brand: "REMY",
    categoriesCount: categories.length,
    razorpay: getRazorpayConfigStatus(),
  });
}
