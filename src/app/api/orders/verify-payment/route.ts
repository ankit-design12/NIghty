import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrderByNumber, updateOrderStatus } from "@/lib/db";
import { verifyRazorpaySignature } from "@/lib/payments/razorpay";

const verifySchema = z.object({
  orderNumber: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }

    const order = await getOrderByNumber(parsed.data.orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const isValid = verifyRazorpaySignature({
      razorpayOrderId: parsed.data.razorpayOrderId,
      razorpayPaymentId: parsed.data.razorpayPaymentId,
      razorpaySignature: parsed.data.razorpaySignature,
    });

    if (!isValid) {
      await updateOrderStatus(order.id, { paymentStatus: "FAILED" });
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatus(order.id, {
      paymentStatus: "PAID",
      fulfillmentStatus: "CONFIRMED",
      gatewayOrderId: parsed.data.razorpayOrderId,
    });
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
