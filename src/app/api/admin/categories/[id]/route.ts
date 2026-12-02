import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { deleteCategory, updateCategory } from "@/lib/db";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  shortLabel: z.string().min(2).optional(),
  slug: z.string().min(2).optional(),
  description: z.string().optional(),
  placeholderTheme: z.string().optional(),
  imageUrl: z.string().nullable().optional(),
  sortOrder: z.number().int().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data." }, { status: 400 });
  }
  const category = await updateCategory(id, parsed.data);
  if (!category) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }
  return NextResponse.json({ category });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const result = await deleteCategory(id);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error || "Cannot delete category." },
      { status: 400 }
    );
  }
  return NextResponse.json({ ok: true });
}
