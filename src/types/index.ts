export type ProductStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";

export type PaymentStatus =
  | "PENDING_GATEWAY"
  | "AWAITING_PAYMENT"
  | "COD_PENDING"
  | "PAID"
  | "FAILED";

export type FulfillmentStatus =
  | "NEW"
  | "CONFIRMED"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface ProductColour {
  name: string;
  hex: string;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  label: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  shortLabel: string;
  description: string;
  placeholderTheme: "cotton" | "linen" | "rayon" | "kaftan" | string;
  imageUrl: string | null;
  sortOrder: number;
  productCount?: number;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  categoryShortLabel?: string;
  fabric: string;
  washingInstructions: string;
  price: number | null;
  discountedPrice: number | null;
  sizes: string[];
  colours: ProductColour[];
  images: ProductImage[];
  stock: number;
  status: ProductStatus;
  isFeatured: boolean;
  isBestseller: boolean;
  isPlaceholder: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  sku: string;
  slug: string;
  name: string;
  categoryName: string;
  size: string;
  colour: string;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;
  isPlaceholderPrice: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  subtotal: number | null;
  shippingFee: number;
  totalAmount: number | null;
  hasUnpricedItems: boolean;
  paymentGateway: string;
  paymentStatus: PaymentStatus;
  gatewayOrderId: string | null;
  fulfillmentStatus: FulfillmentStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "ADMIN" | "CUSTOMER";
  createdAt: string;
}

export interface SiteSettings {
  announcementText: string;
  announcementEnabled: boolean;
  heroHeadline: string;
  heroSubtext: string;
  heroCtaLabel: string;
  brandIntroTitle: string;
  brandIntroBody: string;
  featuredTitle: string;
  featuredSubtitle: string;
  featuredDescription: string;
  featuredCategorySlug: string;
  whatsappNumber: string;
  contactEmail: string;
  businessAddress: string;
  instagramUrl: string;
  facebookUrl: string;
  pinterestUrl: string;
}

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  sku: string;
  name: string;
  categoryName: string;
  price: number | null;
  discountedPrice: number | null;
  size: string;
  colour: string;
  quantity: number;
  imageUrl: string | null;
  placeholderLabel: string;
  stock: number;
}
