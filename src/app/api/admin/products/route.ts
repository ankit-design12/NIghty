import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { createProduct, listProducts } from "@/lib/db";
import { slugify } from "@/lib/format";

const productSchema = z.object({
  sku: z.string().min(2),
  slug: z.string().optional(),
  name: z.string().min(2),
  description: z.string().default(""),
  categoryId: z.string().min(1),
  fabric: z.string().default(""),
  washingInstructions: z.string().default(""),
  price: z.number().int().min(0).nullable().optional(),
  discountedPrice: z.number().int().min(0).nullable().optional(),
  sizes: z.array(z.string()).default(["S", "M", "L", "XL"]),
  colours: z
    .array(z.object({ name: z.string(), hex: z.string() }))
    .default([]),
  images: z
    .array(
      z.object({
        id: z.string(),
        url: z.string(),
        alt: z.string().default(""),
        label: z.string().default(""),
        isPrimary: z.boolean().default(false),
        sortOrder: z.number().int().default(0),
      })
    )
    .default([]),
  stock: z.number().int().min(0).default(0),
  status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]).default("ACTIVE"),
  isFeatured: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  isPlaceholder: z.boolean().default(false),
});

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("q") || undefined;
  const categorySlug = searchParams.get("category") || undefined;
  const result = await listProducts({
    status: "ALL",
    search,
    categorySlug,
    limit: 500,
  });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseSlug = slugify(data.slug || data.name);
    const product = await createProduct({
      sku: data.sku.trim().toUpperCase(),
      slug: `${baseSlug}-${Date.now().toString(36).slice(-4)}`,
      name: data.name.trim(),
      description: data.description,
      categoryId: data.categoryId,
      fabric: data.fabric,
      washingInstructions: data.washingInstructions,
      price: data.price ?? null,
      discountedPrice: data.discountedPrice ?? null,
      sizes: data.sizes,
      colours: data.colours,
      images: data.images,
      stock: data.stock,
      status: data.status,
      isFeatured: data.isFeatured,
      isBestseller: data.isBestseller,
      isPlaceholder: data.isPlaceholder,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create product";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
