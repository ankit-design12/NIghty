import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { createCategory, listCategories } from "@/lib/db";
import { slugify } from "@/lib/format";

const schema = z.object({
  name: z.string().min(2),
  shortLabel: z.string().min(2),
  slug: z.string().optional(),
  description: z.string().default(""),
  placeholderTheme: z.string().default("cotton"),
  sortOrder: z.number().int().default(10),
});

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ categories: await listCategories() });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data." },
        { status: 400 }
      );
    }
    const category = await createCategory({
      name: parsed.data.name.trim(),
      shortLabel: parsed.data.shortLabel.trim(),
      slug: slugify(parsed.data.slug || parsed.data.name),
      description: parsed.data.description,
      placeholderTheme: parsed.data.placeholderTheme,
      sortOrder: parsed.data.sortOrder,
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create category";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
