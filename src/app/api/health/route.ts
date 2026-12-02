import { NextResponse } from "next/server";
import { listCategories } from "@/lib/db";
import { getDatabaseDriverMode } from "@/lib/db-driver";
import { getMediaStorageMode } from "@/lib/storage";
import { getRazorpayConfigStatus } from "@/lib/payments/razorpay";

export async function GET() {
  const categories = await listCategories();
  return NextResponse.json({
    status: "ok",
    brand: "REMY",
    categoriesCount: categories.length,
    database: getDatabaseDriverMode(),
    storage: getMediaStorageMode(),
    razorpay: getRazorpayConfigStatus(),
  });
}
