import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type {
  Category,
  FulfillmentStatus,
  Order,
  OrderItem,
  PaymentStatus,
  Product,
  ProductColour,
  ProductImage,
  ProductStatus,
  ShippingAddress,
  SiteSettings,
  UserSummary,
} from "@/types";
import { hashPassword } from "@/lib/auth";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "remy.db");

declare global {
  // eslint-disable-next-line no-var
  var __remyDb: DatabaseSync | undefined;
  // eslint-disable-next-line no-var
  var __remyDbInitialized: boolean | undefined;
}

function getDbInstance(): DatabaseSync {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!globalThis.__remyDb) {
    globalThis.__remyDb = new DatabaseSync(DB_PATH);
    globalThis.__remyDb.exec("PRAGMA journal_mode = WAL;");
    globalThis.__remyDb.exec("PRAGMA foreign_keys = ON;");
  }
  if (!globalThis.__remyDbInitialized) {
    initializeSchema(globalThis.__remyDb);
    seedInitialData(globalThis.__remyDb);
    globalThis.__remyDbInitialized = true;
  }
  return globalThis.__remyDb;
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      short_label TEXT NOT NULL,
      description TEXT NOT NULL,
      placeholder_theme TEXT NOT NULL DEFAULT 'cotton',
      image_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      category_id TEXT NOT NULL,
      fabric TEXT NOT NULL,
      washing_instructions TEXT NOT NULL,
      price INTEGER,
      discounted_price INTEGER,
      sizes_json TEXT NOT NULL,
      colours_json TEXT NOT NULL,
      images_json TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      is_placeholder INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
    CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'CUSTOMER',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      user_id TEXT,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_address_json TEXT NOT NULL,
      items_json TEXT NOT NULL,
      subtotal INTEGER,
      shipping_fee INTEGER NOT NULL DEFAULT 0,
      total_amount INTEGER,
      has_unpriced_items INTEGER NOT NULL DEFAULT 0,
      payment_gateway TEXT NOT NULL DEFAULT 'RAZORPAY',
      payment_status TEXT NOT NULL DEFAULT 'PENDING_GATEWAY',
      gateway_order_id TEXT,
      fulfillment_status TEXT NOT NULL DEFAULT 'NEW',
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
    CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(customer_email);

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function seedInitialData(db: DatabaseSync): void {
  const now = new Date().toISOString();

  // Seed Categories if empty
  const catCountRow = db
    .prepare("SELECT COUNT(*) as count FROM categories")
    .get() as { count: number };

  if (catCountRow.count === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (id, name, slug, short_label, description, placeholder_theme, image_url, sort_order, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const categoriesSeed = [
      {
        id: "cat-cotton",
        name: "Cotton Nighties",
        slug: "cotton-nighties",
        shortLabel: "Cotton",
        description:
          "Everyday cotton nightwear silhouettes designed for breathable, effortless comfort.",
        theme: "cotton",
        sortOrder: 1,
      },
      {
        id: "cat-linen",
        name: "Linen Nighties",
        slug: "linen-nighties",
        shortLabel: "Linen",
        description:
          "Relaxed linen nightwear pieces with a calm, contemporary drape for warm evenings.",
        theme: "linen",
        sortOrder: 2,
      },
      {
        id: "cat-rayon",
        name: "Rayon Nighties",
        slug: "rayon-nighties",
        shortLabel: "Rayon",
        description:
          "Soft, fluid rayon nighties styled for graceful movement and everyday ease.",
        theme: "rayon",
        sortOrder: 3,
      },
      {
        id: "cat-kaftans",
        name: "Kaftans",
        slug: "kaftans",
        shortLabel: "Kaftans",
        description:
          "Versatile nightwear kaftans blending relaxed proportions with understated elegance.",
        theme: "kaftan",
        sortOrder: 4,
      },
    ];

    for (const c of categoriesSeed) {
      insertCat.run(
        c.id,
        c.name,
        c.slug,
        c.shortLabel,
        c.description,
        c.theme,
        null,
        c.sortOrder,
        now
      );
    }
  }

  // Seed Phase 1 Placeholder Products if empty (NO invented product names or prices)
  const prodCountRow = db
    .prepare("SELECT COUNT(*) as count FROM products")
    .get() as { count: number };

  if (prodCountRow.count === 0) {
    const insertProd = db.prepare(`
      INSERT INTO products (
        id, sku, slug, name, description, category_id, fabric, washing_instructions,
        price, discounted_price, sizes_json, colours_json, images_json, stock,
        status, is_featured, is_bestseller, is_placeholder, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const defaultSizes = JSON.stringify(["XS", "S", "M", "L", "XL", "XXL"]);
    const defaultColours = JSON.stringify([
      { name: "Warm Ivory (Placeholder)", hex: "#F9F7F3" },
      { name: "Dusty Rose (Placeholder)", hex: "#E7D0CA" },
      { name: "Muted Sage (Placeholder)", hex: "#747C61" },
    ]);

    const placeholderCatalogue = [
      {
        id: "prod-ctn-01",
        sku: "REMY-CTN-01",
        slug: "cotton-nighty-placeholder-01",
        name: "Cotton Nighty — Placeholder 01",
        categoryId: "cat-cotton",
        fabric: "Cotton (Exact fabric composition will be updated in Phase 2)",
        isFeatured: 1,
        isBestseller: 1,
      },
      {
        id: "prod-ctn-02",
        sku: "REMY-CTN-02",
        slug: "cotton-nighty-placeholder-02",
        name: "Cotton Nighty — Placeholder 02",
        categoryId: "cat-cotton",
        fabric: "Cotton (Exact fabric composition will be updated in Phase 2)",
        isFeatured: 0,
        isBestseller: 1,
      },
      {
        id: "prod-ctn-03",
        sku: "REMY-CTN-03",
        slug: "cotton-nighty-placeholder-03",
        name: "Cotton Nighty — Placeholder 03",
        categoryId: "cat-cotton",
        fabric: "Cotton (Exact fabric composition will be updated in Phase 2)",
        isFeatured: 0,
        isBestseller: 0,
      },
      {
        id: "prod-lin-01",
        sku: "REMY-LIN-01",
        slug: "linen-nighty-placeholder-01",
        name: "Linen Nighty — Placeholder 01",
        categoryId: "cat-linen",
        fabric: "Linen (Exact fabric composition will be updated in Phase 2)",
        isFeatured: 1,
        isBestseller: 1,
      },
      {
        id: "prod-lin-02",
        sku: "REMY-LIN-02",
        slug: "linen-nighty-placeholder-02",
        name: "Linen Nighty — Placeholder 02",
        categoryId: "cat-linen",
        fabric: "Linen (Exact fabric composition will be updated in Phase 2)",
        isFeatured: 0,
        isBestseller: 0,
      },
      {
        id: "prod-lin-03",
        sku: "REMY-LIN-03",
        slug: "linen-nighty-placeholder-03",
        name: "Linen Nighty — Placeholder 03",
        categoryId: "cat-linen",
        fabric: "Linen (Exact fabric composition will be updated in Phase 2)",
        isFeatured: 0,
        isBestseller: 0,
      },
      {
        id: "prod-ryn-01",
        sku: "REMY-RYN-01",
        slug: "rayon-nighty-placeholder-01",
        name: "Rayon Nighty — Placeholder 01",
        categoryId: "cat-rayon",
        fabric: "Rayon (Exact fabric composition will be updated in Phase 2)",
        isFeatured: 1,
        isBestseller: 1,
      },
      {
        id: "prod-ryn-02",
        sku: "REMY-RYN-02",
        slug: "rayon-nighty-placeholder-02",
        name: "Rayon Nighty — Placeholder 02",
        categoryId: "cat-rayon",
        fabric: "Rayon (Exact fabric composition will be updated in Phase 2)",
        isFeatured: 0,
        isBestseller: 0,
      },
      {
        id: "prod-ryn-03",
        sku: "REMY-RYN-03",
        slug: "rayon-nighty-placeholder-03",
        name: "Rayon Nighty — Placeholder 03",
        categoryId: "cat-rayon",
        fabric: "Rayon (Exact fabric composition will be updated in Phase 2)",
        isFeatured: 0,
        isBestseller: 0,
      },
      {
        id: "prod-kft-01",
        sku: "REMY-KFT-01",
        slug: "kaftan-placeholder-01",
        name: "Kaftan — Placeholder 01",
        categoryId: "cat-kaftans",
        fabric: "To be updated with final product details in Phase 2",
        isFeatured: 1,
        isBestseller: 1,
      },
      {
        id: "prod-kft-02",
        sku: "REMY-KFT-02",
        slug: "kaftan-placeholder-02",
        name: "Kaftan — Placeholder 02",
        categoryId: "cat-kaftans",
        fabric: "To be updated with final product details in Phase 2",
        isFeatured: 0,
        isBestseller: 0,
      },
      {
        id: "prod-kft-03",
        sku: "REMY-KFT-03",
        slug: "kaftan-placeholder-03",
        name: "Kaftan — Placeholder 03",
        categoryId: "cat-kaftans",
        fabric: "To be updated with final product details in Phase 2",
        isFeatured: 0,
        isBestseller: 0,
      },
    ];

    for (const p of placeholderCatalogue) {
      insertProd.run(
        p.id,
        p.sku,
        p.slug,
        p.name,
        "Phase 1 neutral product placeholder. Final silhouette description, sizing notes, and product photographs will be added from the Admin Dashboard in Phase 2.",
        p.categoryId,
        p.fabric,
        "Garment-specific washing and care instructions will be updated when product photography and specifications are uploaded.",
        null, // price intentionally null (no invented prices)
        null, // discounted_price intentionally null
        defaultSizes,
        defaultColours,
        JSON.stringify([]),
        10,
        "ACTIVE",
        p.isFeatured,
        p.isBestseller,
        1,
        now,
        now
      );
    }
  }

  // Seed Default Admin User if no admin exists
  const adminCountRow = db
    .prepare("SELECT COUNT(*) as count FROM users WHERE role = 'ADMIN'")
    .get() as { count: number };

  if (adminCountRow.count === 0) {
    const adminEmail = process.env.REMY_ADMIN_EMAIL || "admin@remy.local";
    const adminPassword = process.env.REMY_ADMIN_PASSWORD || "RemyAdmin2026!";
    db.prepare(
      `INSERT INTO users (id, name, email, phone, password_hash, role, created_at)
       VALUES (?, ?, ?, ?, ?, 'ADMIN', ?)`
    ).run(
      "user-admin-01",
      "REMY Store Owner",
      adminEmail.toLowerCase(),
      null,
      hashPassword(adminPassword),
      now
    );
  }

  // Seed Site Settings if missing
  const defaultSettings: Record<string, string> = {
    announcementText:
      "REMY · Everyday comfort deserves beautiful design · Promotional updates configurable in Admin",
    announcementEnabled: "true",
    heroHeadline: "Comfort, Reimagined.",
    heroSubtext: "Everyday moments deserve a softer kind of style.",
    heroCtaLabel: "Discover REMY",
    brandIntroTitle: "Not just what you wear. How you feel.",
    brandIntroBody:
      "REMY creates women's nightwear designed around everyday comfort and thoughtful styling. Across cotton, linen, rayon, and kaftan silhouettes, our focus stays welcoming, expressive, and effortlessly wearable.",
    featuredTitle: "The Kaftan & Silhouette Edit",
    featuredSubtitle: "Featured Collection",
    featuredDescription:
      "A calm curation of relaxed proportions and thoughtful everyday styles. Designed to frame REMY's upcoming product photography with editorial clarity.",
    featuredCategorySlug: "kaftans",
    whatsappNumber: "",
    contactEmail: "",
    businessAddress: "",
    instagramUrl: "",
    facebookUrl: "",
    pinterestUrl: "",
  };

  const insertSetting = db.prepare(
    `INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)`
  );
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v, now);
  }

  // Upgrade untouched Phase 1 seed defaults to latest creative copy if still on initial strings
  db.prepare(
    `UPDATE site_settings SET value = ?, updated_at = ? WHERE key = 'heroHeadline' AND value = 'Comfort Looks Beautiful on You.'`
  ).run("Comfort, Reimagined.", now);
  db.prepare(
    `UPDATE site_settings SET value = ?, updated_at = ? WHERE key = 'heroSubtext' AND value = 'Discover everyday comfort, thoughtfully styled.'`
  ).run("Everyday moments deserve a softer kind of style.", now);
  db.prepare(
    `UPDATE site_settings SET value = ?, updated_at = ? WHERE key = 'heroCtaLabel' AND value = 'Explore Collection'`
  ).run("Discover REMY", now);
  db.prepare(
    `UPDATE site_settings SET value = ?, updated_at = ? WHERE key = 'brandIntroTitle' AND value = 'Everyday Comfort, Thoughtfully Styled'`
  ).run("Not just what you wear. How you feel.", now);
}

// ---------- Mapping Helpers ----------

function mapCategory(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    shortLabel: String(row.short_label),
    description: String(row.description),
    placeholderTheme: String(row.placeholder_theme || "cotton"),
    imageUrl: row.image_url ? String(row.image_url) : null,
    sortOrder: Number(row.sort_order ?? 0),
    productCount:
      row.product_count !== undefined ? Number(row.product_count) : undefined,
    createdAt: String(row.created_at),
  };
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  try {
    if (typeof raw !== "string") return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    sku: String(row.sku),
    slug: String(row.slug),
    name: String(row.name),
    description: String(row.description),
    categoryId: String(row.category_id),
    categoryName: row.category_name ? String(row.category_name) : undefined,
    categorySlug: row.category_slug ? String(row.category_slug) : undefined,
    categoryShortLabel: row.category_short_label
      ? String(row.category_short_label)
      : undefined,
    fabric: String(row.fabric),
    washingInstructions: String(row.washing_instructions),
    price:
      row.price === null || row.price === undefined ? null : Number(row.price),
    discountedPrice:
      row.discounted_price === null || row.discounted_price === undefined
        ? null
        : Number(row.discounted_price),
    sizes: safeJsonParse<string[]>(row.sizes_json, []),
    colours: safeJsonParse<ProductColour[]>(row.colours_json, []),
    images: safeJsonParse<ProductImage[]>(row.images_json, []),
    stock: Number(row.stock ?? 0),
    status: String(row.status) as ProductStatus,
    isFeatured: Boolean(row.is_featured),
    isBestseller: Boolean(row.is_bestseller),
    isPlaceholder: Boolean(row.is_placeholder),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapOrder(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    userId: row.user_id ? String(row.user_id) : null,
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    shippingAddress: safeJsonParse<ShippingAddress>(row.shipping_address_json, {
      line1: "",
      city: "",
      state: "",
      pinCode: "",
      country: "India",
    }),
    items: safeJsonParse<OrderItem[]>(row.items_json, []),
    subtotal:
      row.subtotal === null || row.subtotal === undefined
        ? null
        : Number(row.subtotal),
    shippingFee: Number(row.shipping_fee ?? 0),
    totalAmount:
      row.total_amount === null || row.total_amount === undefined
        ? null
        : Number(row.total_amount),
    hasUnpricedItems: Boolean(row.has_unpriced_items),
    paymentGateway: String(row.payment_gateway || "RAZORPAY"),
    paymentStatus: String(row.payment_status) as PaymentStatus,
    gatewayOrderId: row.gateway_order_id ? String(row.gateway_order_id) : null,
    fulfillmentStatus: String(row.fulfillment_status) as FulfillmentStatus,
    notes: row.notes ? String(row.notes) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

// ---------- Categories ----------

export function listCategories(): Category[] {
  const db = getDbInstance();
  const rows = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.status = 'ACTIVE') as product_count
       FROM categories c
       ORDER BY c.sort_order ASC, c.name ASC`
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapCategory);
}

export function getCategoryBySlug(slug: string): Category | null {
  const db = getDbInstance();
  const row = db
    .prepare("SELECT * FROM categories WHERE slug = ?")
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapCategory(row) : null;
}

export function createCategory(input: {
  name: string;
  slug: string;
  shortLabel: string;
  description: string;
  placeholderTheme?: string;
  sortOrder?: number;
}): Category {
  const db = getDbInstance();
  const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO categories (id, name, slug, short_label, description, placeholder_theme, image_url, sort_order, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?)`
  ).run(
    id,
    input.name,
    input.slug,
    input.shortLabel,
    input.description,
    input.placeholderTheme || "cotton",
    input.sortOrder ?? 10,
    now
  );
  const row = db
    .prepare("SELECT * FROM categories WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return mapCategory(row);
}

export function updateCategory(
  id: string,
  input: Partial<{
    name: string;
    slug: string;
    shortLabel: string;
    description: string;
    placeholderTheme: string;
    imageUrl: string | null;
    sortOrder: number;
  }>
): Category | null {
  const db = getDbInstance();
  const existingRow = db
    .prepare("SELECT * FROM categories WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!existingRow) return null;
  const existing = mapCategory(existingRow);

  db.prepare(
    `UPDATE categories
     SET name = ?, slug = ?, short_label = ?, description = ?, placeholder_theme = ?, image_url = ?, sort_order = ?
     WHERE id = ?`
  ).run(
    input.name ?? existing.name,
    input.slug ?? existing.slug,
    input.shortLabel ?? existing.shortLabel,
    input.description ?? existing.description,
    input.placeholderTheme ?? existing.placeholderTheme,
    input.imageUrl !== undefined ? input.imageUrl : existing.imageUrl,
    input.sortOrder ?? existing.sortOrder,
    id
  );
  const updated = db
    .prepare("SELECT * FROM categories WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return mapCategory(updated);
}

export function deleteCategory(id: string): { ok: boolean; error?: string } {
  const db = getDbInstance();
  const countRow = db
    .prepare("SELECT COUNT(*) as count FROM products WHERE category_id = ?")
    .get(id) as { count: number };
  if (countRow.count > 0) {
    return {
      ok: false,
      error:
        "Cannot delete a category that still contains products. Reassign or delete its products first.",
    };
  }
  const result = db.prepare("DELETE FROM categories WHERE id = ?").run(id);
  return { ok: result.changes > 0 };
}

// ---------- Products ----------

export interface ProductFilterOptions {
  categorySlug?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "newest" | "price_asc" | "price_desc" | "name_asc";
  status?: ProductStatus | "ALL";
  featuredOnly?: boolean;
  bestsellerOnly?: boolean;
  limit?: number;
  offset?: number;
}

export function listProducts(options: ProductFilterOptions = {}): {
  products: Product[];
  total: number;
} {
  const db = getDbInstance();
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (options.status !== "ALL") {
    where.push("p.status = ?");
    params.push(options.status || "ACTIVE");
  }

  if (options.categorySlug && options.categorySlug !== "all") {
    where.push("c.slug = ?");
    params.push(options.categorySlug);
  }

  if (options.featuredOnly) {
    where.push("p.is_featured = 1");
  }

  if (options.bestsellerOnly) {
    where.push("p.is_bestseller = 1");
  }

  if (options.search && options.search.trim()) {
    const q = `%${options.search.trim().toLowerCase()}%`;
    where.push(
      "(LOWER(p.name) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(p.fabric) LIKE ? OR LOWER(p.sku) LIKE ? OR LOWER(c.name) LIKE ?)"
    );
    params.push(q, q, q, q, q);
  }

  if (options.minPrice !== undefined && !Number.isNaN(options.minPrice)) {
    where.push("COALESCE(p.discounted_price, p.price) >= ?");
    params.push(options.minPrice);
  }

  if (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice)) {
    where.push("COALESCE(p.discounted_price, p.price) <= ?");
    params.push(options.maxPrice);
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

  let orderSql = "ORDER BY p.is_featured DESC, p.is_bestseller DESC, p.created_at DESC";
  switch (options.sort) {
    case "newest":
      orderSql = "ORDER BY p.created_at DESC";
      break;
    case "price_asc":
      orderSql =
        "ORDER BY CASE WHEN COALESCE(p.discounted_price, p.price) IS NULL THEN 1 ELSE 0 END, COALESCE(p.discounted_price, p.price) ASC, p.name ASC";
      break;
    case "price_desc":
      orderSql =
        "ORDER BY CASE WHEN COALESCE(p.discounted_price, p.price) IS NULL THEN 1 ELSE 0 END, COALESCE(p.discounted_price, p.price) DESC, p.name ASC";
      break;
    case "name_asc":
      orderSql = "ORDER BY p.name ASC";
      break;
    default:
      break;
  }

  const countRow = db
    .prepare(
      `SELECT COUNT(*) as count
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereSql}`
    )
    .get(...params) as { count: number };

  const limit = options.limit ?? 100;
  const offset = options.offset ?? 0;

  const rows = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug, c.short_label as category_short_label
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereSql}
       ${orderSql}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as Record<string, unknown>[];

  return {
    products: rows.map(mapProduct),
    total: countRow.count,
  };
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDbInstance();
  const row = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug, c.short_label as category_short_label
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ?`
    )
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapProduct(row) : null;
}

export function getProductById(id: string): Product | null {
  const db = getDbInstance();
  const row = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug, c.short_label as category_short_label
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`
    )
    .get(id) as Record<string, unknown> | undefined;
  return row ? mapProduct(row) : null;
}

export function getRelatedProducts(
  productId: string,
  categoryId: string,
  limit = 4
): Product[] {
  const db = getDbInstance();
  const rows = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug, c.short_label as category_short_label
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.status = 'ACTIVE' AND p.id != ? AND p.category_id = ?
       ORDER BY p.is_featured DESC, p.created_at DESC
       LIMIT ?`
    )
    .all(productId, categoryId, limit) as Record<string, unknown>[];
  return rows.map(mapProduct);
}

export interface UpsertProductInput {
  sku: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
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
}

export function createProduct(input: UpsertProductInput): Product {
  const db = getDbInstance();
  const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO products (
      id, sku, slug, name, description, category_id, fabric, washing_instructions,
      price, discounted_price, sizes_json, colours_json, images_json, stock,
      status, is_featured, is_bestseller, is_placeholder, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.sku,
    input.slug,
    input.name,
    input.description,
    input.categoryId,
    input.fabric,
    input.washingInstructions,
    input.price,
    input.discountedPrice,
    JSON.stringify(input.sizes),
    JSON.stringify(input.colours),
    JSON.stringify(input.images),
    input.stock,
    input.status,
    input.isFeatured ? 1 : 0,
    input.isBestseller ? 1 : 0,
    input.isPlaceholder ? 1 : 0,
    now,
    now
  );

  return getProductById(id)!;
}

export function updateProduct(
  id: string,
  input: Partial<UpsertProductInput>
): Product | null {
  const db = getDbInstance();
  const existing = getProductById(id);
  if (!existing) return null;
  const now = new Date().toISOString();

  db.prepare(
    `UPDATE products SET
      sku = ?,
      slug = ?,
      name = ?,
      description = ?,
      category_id = ?,
      fabric = ?,
      washing_instructions = ?,
      price = ?,
      discounted_price = ?,
      sizes_json = ?,
      colours_json = ?,
      images_json = ?,
      stock = ?,
      status = ?,
      is_featured = ?,
      is_bestseller = ?,
      is_placeholder = ?,
      updated_at = ?
     WHERE id = ?`
  ).run(
    input.sku ?? existing.sku,
    input.slug ?? existing.slug,
    input.name ?? existing.name,
    input.description ?? existing.description,
    input.categoryId ?? existing.categoryId,
    input.fabric ?? existing.fabric,
    input.washingInstructions ?? existing.washingInstructions,
    input.price !== undefined ? input.price : existing.price,
    input.discountedPrice !== undefined
      ? input.discountedPrice
      : existing.discountedPrice,
    JSON.stringify(input.sizes ?? existing.sizes),
    JSON.stringify(input.colours ?? existing.colours),
    JSON.stringify(input.images ?? existing.images),
    input.stock !== undefined ? input.stock : existing.stock,
    input.status ?? existing.status,
    input.isFeatured !== undefined
      ? input.isFeatured
        ? 1
        : 0
      : existing.isFeatured
        ? 1
        : 0,
    input.isBestseller !== undefined
      ? input.isBestseller
        ? 1
        : 0
      : existing.isBestseller
        ? 1
        : 0,
    input.isPlaceholder !== undefined
      ? input.isPlaceholder
        ? 1
        : 0
      : existing.isPlaceholder
        ? 1
        : 0,
    now,
    id
  );

  return getProductById(id);
}

export function deleteProduct(id: string): boolean {
  const db = getDbInstance();
  const res = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return res.changes > 0;
}

// ---------- Users ----------

export function getUserByEmail(
  email: string
): (UserSummary & { passwordHash: string }) | null {
  const db = getDbInstance();
  const row = db
    .prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?)")
    .get(email.trim()) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    role: String(row.role) as "ADMIN" | "CUSTOMER",
    passwordHash: String(row.password_hash),
    createdAt: String(row.created_at),
  };
}

export function createUser(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role?: "ADMIN" | "CUSTOMER";
}): UserSummary {
  const db = getDbInstance();
  const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO users (id, name, email, phone, password_hash, role, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.name.trim(),
    input.email.trim().toLowerCase(),
    input.phone?.trim() || null,
    hashPassword(input.password),
    input.role || "CUSTOMER",
    now
  );
  return {
    id,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || null,
    role: input.role || "CUSTOMER",
    createdAt: now,
  };
}

export function listCustomers(): UserSummary[] {
  const db = getDbInstance();
  const rows = db
    .prepare(
      "SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC"
    )
    .all() as Record<string, unknown>[];
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    role: String(row.role) as "ADMIN" | "CUSTOMER",
    createdAt: String(row.created_at),
  }));
}

// ---------- Orders ----------

export function createOrder(input: {
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  shippingFee: number;
  paymentGateway: string;
  paymentStatus: PaymentStatus;
  gatewayOrderId?: string | null;
  notes?: string;
}): Order {
  const db = getDbInstance();
  const id = `ord-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear();
  const orderNumber = `RMY-${year}-${randomSuffix}`;

  const hasUnpriced = input.items.some((i) => i.isPlaceholderPrice || i.unitPrice === null);
  const subtotal = hasUnpriced
    ? null
    : input.items.reduce((acc, item) => acc + (item.lineTotal ?? 0), 0);
  const totalAmount = subtotal === null ? null : subtotal + input.shippingFee;

  db.prepare(
    `INSERT INTO orders (
      id, order_number, user_id, customer_name, customer_email, customer_phone,
      shipping_address_json, items_json, subtotal, shipping_fee, total_amount,
      has_unpriced_items, payment_gateway, payment_status, gateway_order_id,
      fulfillment_status, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW', ?, ?, ?)`
  ).run(
    id,
    orderNumber,
    input.userId || null,
    input.customerName,
    input.customerEmail.toLowerCase(),
    input.customerPhone,
    JSON.stringify(input.shippingAddress),
    JSON.stringify(input.items),
    subtotal,
    input.shippingFee,
    totalAmount,
    hasUnpriced ? 1 : 0,
    input.paymentGateway,
    input.paymentStatus,
    input.gatewayOrderId || null,
    input.notes || null,
    now,
    now
  );

  // Decrement stock for ordered products where stock >= quantity
  const decStock = db.prepare(
    `UPDATE products SET stock = MAX(0, stock - ?), updated_at = ? WHERE id = ?`
  );
  for (const item of input.items) {
    decStock.run(item.quantity, now, item.productId);
  }

  return getOrderByNumber(orderNumber)!;
}

export function getOrderByNumber(orderNumber: string): Order | null {
  const db = getDbInstance();
  const row = db
    .prepare("SELECT * FROM orders WHERE order_number = ?")
    .get(orderNumber) as Record<string, unknown> | undefined;
  return row ? mapOrder(row) : null;
}

export function listOrders(filters?: {
  userId?: string;
  email?: string;
}): Order[] {
  const db = getDbInstance();
  const where: string[] = [];
  const params: string[] = [];
  if (filters?.userId) {
    where.push("user_id = ?");
    params.push(filters.userId);
  }
  if (filters?.email) {
    where.push("LOWER(customer_email) = LOWER(?)");
    params.push(filters.email);
  }
  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM orders ${whereSql} ORDER BY created_at DESC`)
    .all(...params) as Record<string, unknown>[];
  return rows.map(mapOrder);
}

export function updateOrderStatus(
  id: string,
  updates: Partial<{
    fulfillmentStatus: FulfillmentStatus;
    paymentStatus: PaymentStatus;
    gatewayOrderId: string | null;
  }>
): Order | null {
  const db = getDbInstance();
  const existingRow = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!existingRow) return null;
  const existing = mapOrder(existingRow);
  const now = new Date().toISOString();

  db.prepare(
    `UPDATE orders SET fulfillment_status = ?, payment_status = ?, gateway_order_id = ?, updated_at = ? WHERE id = ?`
  ).run(
    updates.fulfillmentStatus ?? existing.fulfillmentStatus,
    updates.paymentStatus ?? existing.paymentStatus,
    updates.gatewayOrderId !== undefined
      ? updates.gatewayOrderId
      : existing.gatewayOrderId,
    now,
    id
  );
  const updated = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return mapOrder(updated);
}

// ---------- Newsletter ----------

export function subscribeNewsletter(email: string): {
  subscribed: boolean;
  alreadyExists: boolean;
} {
  const db = getDbInstance();
  const normalized = email.trim().toLowerCase();
  const existing = db
    .prepare("SELECT id FROM newsletter_subscribers WHERE email = ?")
    .get(normalized);
  if (existing) {
    return { subscribed: true, alreadyExists: true };
  }
  db.prepare(
    "INSERT INTO newsletter_subscribers (id, email, created_at) VALUES (?, ?, ?)"
  ).run(`sub-${crypto.randomUUID().slice(0, 8)}`, normalized, new Date().toISOString());
  return { subscribed: true, alreadyExists: false };
}

export function listNewsletterSubscribers(): {
  id: string;
  email: string;
  createdAt: string;
}[] {
  const db = getDbInstance();
  const rows = db
    .prepare("SELECT * FROM newsletter_subscribers ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    email: String(r.email),
    createdAt: String(r.created_at),
  }));
}

// ---------- Site Settings ----------

export function getSiteSettings(): SiteSettings {
  const db = getDbInstance();
  const rows = db
    .prepare("SELECT key, value FROM site_settings")
    .all() as { key: string; value: string }[];
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    announcementText: map.announcementText || "",
    announcementEnabled: map.announcementEnabled !== "false",
    heroHeadline: map.heroHeadline || "Comfort Looks Beautiful on You.",
    heroSubtext:
      map.heroSubtext || "Discover everyday comfort, thoughtfully styled.",
    heroCtaLabel: map.heroCtaLabel || "Explore Collection",
    brandIntroTitle:
      map.brandIntroTitle || "Everyday Comfort, Thoughtfully Styled",
    brandIntroBody: map.brandIntroBody || "",
    featuredTitle: map.featuredTitle || "The Kaftan & Silhouette Edit",
    featuredSubtitle: map.featuredSubtitle || "Featured Collection",
    featuredDescription: map.featuredDescription || "",
    featuredCategorySlug: map.featuredCategorySlug || "kaftans",
    whatsappNumber: map.whatsappNumber || "",
    contactEmail: map.contactEmail || "",
    businessAddress: map.businessAddress || "",
    instagramUrl: map.instagramUrl || "",
    facebookUrl: map.facebookUrl || "",
    pinterestUrl: map.pinterestUrl || "",
  };
}

export function updateSiteSettings(
  updates: Partial<SiteSettings>
): SiteSettings {
  const db = getDbInstance();
  const now = new Date().toISOString();
  const upsert = db.prepare(
    `INSERT INTO site_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  );
  for (const [k, v] of Object.entries(updates)) {
    if (v === undefined) continue;
    upsert.run(k, String(v), now);
  }
  return getSiteSettings();
}
