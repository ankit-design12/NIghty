import { NextResponse } from "next/server";
import { listProducts } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get("category") || undefined;
  const search = searchParams.get("q") || undefined;
  const minPriceRaw = searchParams.get("minPrice");
  const maxPriceRaw = searchParams.get("maxPrice");
  const sort = (searchParams.get("sort") || "featured") as
    | "featured"
    | "newest"
    | "price_asc"
    | "price_desc"
    | "name_asc";
  const featuredOnly = searchParams.get("featured") === "true";
  const bestsellerOnly = searchParams.get("bestseller") === "true";

  const minPrice = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;

  const result = await listProducts({
    categorySlug,
    search,
    minPrice,
    maxPrice,
    sort,
    featuredOnly,
    bestsellerOnly,
    status: "ACTIVE",
  });

  return NextResponse.json(result);
}
