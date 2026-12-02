import { NextResponse } from "next/server";
import { z } from "zod";
import { subscribeNewsletter } from "@/lib/db";

const schema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }
    const result = await subscribeNewsletter(parsed.data.email);
    return NextResponse.json({
      ok: true,
      alreadyExists: result.alreadyExists,
      message: result.alreadyExists
        ? "You are already subscribed to REMY updates."
        : "Thank you for joining the REMY mailing list.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process subscription." },
      { status: 500 }
    );
  }
}
