import crypto from "node:crypto";

export interface RazorpayConfigStatus {
  configured: boolean;
  keyIdPresent: boolean;
  mode: "UNCONFIGURED" | "TEST" | "LIVE";
}

export function getRazorpayConfigStatus(): RazorpayConfigStatus {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const configured = Boolean(keyId && keySecret);
  let mode: RazorpayConfigStatus["mode"] = "UNCONFIGURED";
  if (configured) {
    mode = keyId.startsWith("rzp_live_") ? "LIVE" : "TEST";
  }
  return {
    configured,
    keyIdPresent: Boolean(keyId),
    mode,
  };
}

export interface CreateGatewayOrderInput {
  orderNumber: string;
  amountInr: number;
  currency?: "INR";
}

export interface GatewayOrderResult {
  ready: boolean;
  gateway: "RAZORPAY";
  gatewayOrderId: string | null;
  amountPaise: number | null;
  currency: "INR";
  keyId: string | null;
  message: string;
}

/**
 * Razorpay integration service boundary.
 * Never simulates a successful payment when credentials are absent.
 * When RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are provided, creates a genuine
 * Razorpay order via the REST Orders API.
 */
export async function createRazorpayOrder(
  input: CreateGatewayOrderInput
): Promise<GatewayOrderResult> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return {
      ready: false,
      gateway: "RAZORPAY",
      gatewayOrderId: null,
      amountPaise: null,
      currency: "INR",
      keyId: null,
      message:
        "Razorpay credentials are not configured yet. Order has been recorded with PENDING_GATEWAY status; payment will not be simulated.",
    };
  }

  const amountPaise = Math.round(input.amountInr * 100);
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: input.currency || "INR",
      receipt: input.orderNumber,
      payment_capture: 1,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Razorpay order creation failed: ${errorText}`);
  }

  const data = (await response.json()) as { id: string; amount: number };
  return {
    ready: true,
    gateway: "RAZORPAY",
    gatewayOrderId: data.id,
    amountPaise: data.amount,
    currency: "INR",
    keyId,
    message: "Razorpay order created and awaiting payment.",
  };
}

export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return false;
  const body = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(body)
    .digest("hex");
  const expectedBuf = Buffer.from(expected);
  const receivedBuf = Buffer.from(params.razorpaySignature);
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
