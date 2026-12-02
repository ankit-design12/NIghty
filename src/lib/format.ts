export function formatPrice(price: number | null | undefined): string {
  if (price === null || price === undefined) {
    return "Price TBD";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function getDiscountPercent(
  price: number | null | undefined,
  discountedPrice: number | null | undefined
): number | null {
  if (
    price === null ||
    price === undefined ||
    discountedPrice === null ||
    discountedPrice === undefined ||
    price <= 0 ||
    discountedPrice >= price
  ) {
    return null;
  }
  return Math.round(((price - discountedPrice) / price) * 100);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildWhatsAppUrl(
  phoneNumber: string,
  message: string
): string | null {
  const digits = phoneNumber.replace(/[^0-9]/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
