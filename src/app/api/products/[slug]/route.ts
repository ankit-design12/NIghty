import { NextResponse } from "next/server";
import { getProductBySlug, getRelatedProducts } from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "ACTIVE") {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  const related = await getRelatedProducts(product.id, product.categoryId, 4);
  return NextResponse.json({ product, related });
}
