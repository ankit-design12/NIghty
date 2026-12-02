import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ settings: await getSiteSettings() });
}
