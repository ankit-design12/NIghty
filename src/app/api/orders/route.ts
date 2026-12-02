import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import {
  createOrder,
  getOrderByNumber,
  getProductById,
  listOrders,
  updateOrderStatus,
} from "@/lib/db";
import { createRazorpayOrder } from "@/lib/payments/razorpay";
import type { OrderItem } from "@/types";

const createOrderSchema = z.object({
  customerName: z.string().min(2, "Full name is required."),
  customerEmail: z.string().email("Valid email is required."),
  customerPhone: z.string().min(7, "Phone number is required."),
  shippingAddress: z.object({
    line1: z.string().min(3, "Address line 1 is required."),
    line2: z.string().optional(),
    city: z.string().min(2, "City is required."),
    state: z.string().min(2, "State is required."),
    pinCode: z.string().min(4, "PIN code is required."),
    country: z.string().default("India"),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        size: z.string().min(1),
        colour: z.string().default("Default"),
        quantity: z.number().int().min(1).max(25),
      })
    )
    .min(1, "Your shopping bag is empty."),
  paymentMethod: z.enum(["COD", "RAZORPAY"]).default("RAZORPAY"),
  notes: z.string().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber");
  const email = searchParams.get("email");

  if (orderNumber && email) {
    const order = await getOrderByNumber(orderNumber.trim());
    if (!order || order.customerEmail.toLowerCase() !== email.trim().toLowerCase()) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await listOrders({
    userId: session.userId,
    email: session.email,
  });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    const session = await getSession();
    const validatedItems: OrderItem[] = [];

    for (const reqItem of parsed.data.items) {
      const product = await getProductById(reqItem.productId);
      if (!product || product.status !== "ACTIVE") {
        return NextResponse.json(
          { error: `Selected item is unavailable (${reqItem.productId}).` },
          { status: 400 }
        );
      }
      if (product.stock <= 0 || reqItem.quantity > product.stock) {
        return NextResponse.json(
          {
            error:
              product.stock <= 0
                ? `${product.name} is currently out of stock.`
                : `Only ${product.stock} available for ${product.name}.`,
          },
          { status: 400 }
        );
      }
      const effectivePrice = product.discountedPrice ?? product.price;
      const isPlaceholderPrice = effectivePrice === null;
      validatedItems.push({
        productId: product.id,
        sku: product.sku,
        slug: product.slug,
        name: product.name,
        categoryName: product.categoryName || "Nightwear",
        size: reqItem.size,
        colour: reqItem.colour,
        quantity: reqItem.quantity,
        unitPrice: effectivePrice,
        lineTotal:
          effectivePrice === null ? null : effectivePrice * reqItem.quantity,
        isPlaceholderPrice,
      });
    }

    const isCod = parsed.data.paymentMethod === "COD";

    const order = await createOrder({
      userId: session?.userId ?? null,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      customerPhone: parsed.data.customerPhone,
      shippingAddress: parsed.data.shippingAddress,
      items: validatedItems,
      shippingFee: 0,
      paymentGateway: isCod ? "COD" : "RAZORPAY",
      paymentStatus: isCod ? "COD_PENDING" : "PENDING_GATEWAY",
      fulfillmentStatus: isCod ? "CONFIRMED" : "NEW",
      notes: parsed.data.notes,
    });

    let gatewayResult = null;
    if (!isCod && order.totalAmount !== null && order.totalAmount > 0) {
      gatewayResult = await createRazorpayOrder({
        orderNumber: order.orderNumber,
        amountInr: order.totalAmount,
      });
      if (gatewayResult.ready && gatewayResult.gatewayOrderId) {
        await updateOrderStatus(order.id, {
          paymentStatus: "AWAITING_PAYMENT",
          gatewayOrderId: gatewayResult.gatewayOrderId,
        });
      }
    }

    const freshOrder = (await getOrderByNumber(order.orderNumber))!;
    return NextResponse.json(
      {
        order: freshOrder,
        gateway: gatewayResult,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json(
      { error: "Unable to create order. Please try again." },
      { status: 500 }
    );
  }
}
