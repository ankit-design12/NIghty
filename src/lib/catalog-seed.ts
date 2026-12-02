import type { ProductColour, ProductImage } from "@/types";

export interface CatalogProductSeed {
  id: string;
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
  isFeatured: number;
  isBestseller: number;
  isPlaceholder: number;
}

const LAUNCH_SIZES = ["L", "XL", "XXL"];
const LAUNCH_MRP = 2999;
const LAUNCH_SALE_PRICE = 1299;

export const LAUNCH_CATALOGUE_PRODUCTS: CatalogProductSeed[] = [
  // ---------- RAYON NIGHTIES (7 products, 11 authentic photos) ----------
  {
    id: "prod-ray-r3067",
    sku: "R3067",
    slug: "r3067-floral-lace-rayon-nighty",
    name: "R3067 Floral Crochet-Lace Rayon Nighty",
    description:
      "Soft rayon discharge nighty patterned in miniature floral sprigs and finished with a tonal crochet-lace embroidered front placket and comfortable short sleeves.",
    categoryId: "cat-rayon",
    fabric: "Rayon Discharge — soft drape with breathable everyday comfort",
    washingInstructions:
      "Gentle machine wash or cold hand wash separately. Dry in shade; warm iron on reverse.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [
      { name: "Midnight Navy", hex: "#232544" },
      { name: "Espresso Maroon", hex: "#4D1E1D" },
    ],
    images: [
      {
        id: "img-r3067a",
        url: "/images/catalog/rayon/R3067A-navy.jpeg",
        alt: "REMY R3067A Midnight Navy Floral Crochet-Lace Rayon Nighty",
        label: "Midnight Navy (R3067A)",
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: "img-r3067b",
        url: "/images/catalog/rayon/R3067B-maroon.jpeg",
        alt: "REMY R3067B Espresso Maroon Floral Crochet-Lace Rayon Nighty",
        label: "Espresso Maroon (R3067B)",
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    stock: 15,
    isFeatured: 1,
    isBestseller: 1,
    isPlaceholder: 0,
  },
  {
    id: "prod-ray-r3066",
    sku: "R3066",
    slug: "r3066-abstract-vneck-rayon-nighty",
    name: "R3066 Abstract Discharge V-Neck Rayon Nighty",
    description:
      "Fluid rayon discharge nighty featuring an all-over organic pebble motif, contrast topstitched V-neckline, and three-button front placket.",
    categoryId: "cat-rayon",
    fabric: "Rayon Discharge — smooth finish with relaxed drape",
    washingInstructions:
      "Cold gentle wash with mild detergent. Line dry away from harsh sunlight.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [
      { name: "Deep Forest Teal", hex: "#234942" },
      { name: "Olive Brown", hex: "#5A4424" },
    ],
    images: [
      {
        id: "img-r3066a",
        url: "/images/catalog/rayon/R3066A-teal.jpeg",
        alt: "REMY R3066A Deep Forest Teal Abstract V-Neck Rayon Nighty",
        label: "Deep Forest Teal (R3066A)",
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: "img-r3066b",
        url: "/images/catalog/rayon/R3066B-olive-brown.jpeg",
        alt: "REMY R3066B Olive Brown Abstract V-Neck Rayon Nighty",
        label: "Olive Brown (R3066B)",
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    stock: 15,
    isFeatured: 1,
    isBestseller: 1,
    isPlaceholder: 0,
  },
  {
    id: "prod-ray-r3069",
    sku: "R3069",
    slug: "r3069-batik-orb-rayon-nighty",
    name: "R3069 Batik Orb Notch-Neck Rayon Nighty",
    description:
      "Expressive painterly orb discharge print on soft breathable rayon with a keyhole notch neckline and contrast stitched front placket.",
    categoryId: "cat-rayon",
    fabric: "Rayon Discharge — lightweight fluid weave",
    washingInstructions:
      "Cold hand wash or delicate cycle. Do not bleach; dry in shade.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [
      { name: "Slate Teal", hex: "#1B525A" },
      { name: "Olive Ochre", hex: "#6B5E26" },
    ],
    images: [
      {
        id: "img-r3069a",
        url: "/images/catalog/rayon/R3069A-slate-teal.jpeg",
        alt: "REMY R3069A Slate Teal Batik Orb Rayon Nighty",
        label: "Slate Teal (R3069A)",
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: "img-r3069b",
        url: "/images/catalog/rayon/R3069B-olive-ochre.jpeg",
        alt: "REMY R3069B Olive Ochre Batik Orb Rayon Nighty",
        label: "Olive Ochre (R3069B)",
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    stock: 14,
    isFeatured: 0,
    isBestseller: 1,
    isPlaceholder: 0,
  },
  {
    id: "prod-ray-r3075",
    sku: "R3075",
    slug: "r3075-pleated-yoke-botanical-rayon-nighty",
    name: "R3075 Pleated-Yoke Botanical Rayon Nighty",
    description:
      "Soft flowing rayon silhouette styled with an artistic botanical print, pintuck-pleated button placket, and delicate lace-trimmed sleeve hems.",
    categoryId: "cat-rayon",
    fabric: "Soft Rayon — cool, fluid everyday drape",
    washingInstructions:
      "Gentle cold wash. Dry in shade; medium warm iron on reverse.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [
      { name: "Emerald & Charcoal", hex: "#3A7254" },
      { name: "Mauve Plum & Olive", hex: "#76505A" },
    ],
    images: [
      {
        id: "img-r3075a",
        url: "/images/catalog/rayon/R3075A-emerald.jpeg",
        alt: "REMY R3075A Emerald Botanical Rayon Nighty",
        label: "Emerald & Charcoal (R3075A)",
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: "img-r3075b",
        url: "/images/catalog/rayon/R3075B-mauve-olive.jpeg",
        alt: "REMY R3075B Mauve Plum & Olive Botanical Rayon Nighty",
        label: "Mauve Plum & Olive (R3075B)",
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    stock: 14,
    isFeatured: 0,
    isBestseller: 0,
    isPlaceholder: 0,
  },
  {
    id: "prod-ray-r3045a",
    sku: "R3045A",
    slug: "r3045a-navy-blossom-rayon-nighty",
    name: "R3045A Navy Blossom Contrast-Placket Rayon Nighty",
    description:
      "Premium rayon full-length nighty in deep navy cream-blossom print, tailored with a solid burgundy curved neckline, four-button pintuck placket, and piped sleeves.",
    categoryId: "cat-rayon",
    fabric: "Premium Rayon — dense, soft-hand drape",
    washingInstructions:
      "Gentle machine or hand wash in cold water. Dry flat or on hanger in shade.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [{ name: "Midnight Navy", hex: "#1B223C" }],
    images: [
      {
        id: "img-r3045a",
        url: "/images/catalog/rayon/R3045A-navy.jpeg",
        alt: "REMY R3045A Navy Blossom Contrast-Placket Rayon Nighty",
        label: "Midnight Navy (R3045A)",
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    stock: 12,
    isFeatured: 0,
    isBestseller: 1,
    isPlaceholder: 0,
  },
  {
    id: "prod-ray-r3045b",
    sku: "R3045B",
    slug: "r3045b-black-willow-leaf-rayon-nighty",
    name: "R3045B Black Willow-Leaf Contrast-Placket Rayon Nighty",
    description:
      "Premium rayon full-length nighty in black willow-leaf print accented with a deep maroon pintuck button placket and matching sleeve trim.",
    categoryId: "cat-rayon",
    fabric: "Premium Rayon — dense, soft-hand drape",
    washingInstructions:
      "Cold wash separately with mild detergent. Dry in shade.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [{ name: "Jet Black", hex: "#1D1D1D" }],
    images: [
      {
        id: "img-r3045b",
        url: "/images/catalog/rayon/R3045B-black.jpeg",
        alt: "REMY R3045B Black Willow-Leaf Contrast-Placket Rayon Nighty",
        label: "Jet Black (R3045B)",
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    stock: 12,
    isFeatured: 0,
    isBestseller: 0,
    isPlaceholder: 0,
  },
  {
    id: "prod-ray-r3068b",
    sku: "R3068B",
    slug: "r3068b-beige-botanical-vine-rayon-nighty",
    name: "R3068B Warm Beige Botanical-Vine Rayon Nighty",
    description:
      "Warm khaki-beige rayon discharge nighty printed with classic charcoal botanical vines and tailored with a stitched notch neckline and button placket.",
    categoryId: "cat-rayon",
    fabric: "Rayon Discharge — airy weave with soft fall",
    washingInstructions:
      "Cold gentle wash. Dry in shade; warm iron inside out.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [{ name: "Warm Khaki Beige", hex: "#B5A38A" }],
    images: [
      {
        id: "img-r3068b",
        url: "/images/catalog/rayon/R3068B-beige.jpeg",
        alt: "REMY R3068B Warm Beige Botanical-Vine Rayon Nighty",
        label: "Warm Khaki Beige (R3068B)",
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    stock: 12,
    isFeatured: 0,
    isBestseller: 0,
    isPlaceholder: 0,
  },

  // ---------- JACQUARD COTTON NIGHTIES (4 products, 6 authentic photos) ----------
  {
    id: "prod-ctn-r3072",
    sku: "R3072",
    slug: "r3072-embroidered-floral-jacquard-cotton-nighty",
    name: "R3072 Embroidered Floral Jacquard Cotton Nighty",
    description:
      "Breathable textured jacquard cotton nighty patterned with delicate florals, detailed with diagonal floral chest embroidery and piped notch collar.",
    categoryId: "cat-cotton",
    fabric: "Premium Jacquard Cotton — textured weave, cool & breathable",
    washingInstructions:
      "Machine wash cold on gentle cycle with mild detergent. Dry in shade.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [
      { name: "Warm Cream", hex: "#EAE5D8" },
      { name: "Mint Green", hex: "#A8D7B9" },
    ],
    images: [
      {
        id: "img-r3072a",
        url: "/images/catalog/cotton/R3072A-cream.jpeg",
        alt: "REMY R3072A Warm Cream Embroidered Floral Jacquard Cotton Nighty",
        label: "Warm Cream (R3072A)",
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: "img-r3072b",
        url: "/images/catalog/cotton/R3072B-mint.jpeg",
        alt: "REMY R3072B Mint Green Embroidered Floral Jacquard Cotton Nighty",
        label: "Mint Green (R3072B)",
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    stock: 15,
    isFeatured: 1,
    isBestseller: 1,
    isPlaceholder: 0,
  },
  {
    id: "prod-ctn-r3073",
    sku: "R3073",
    slug: "r3073-scallop-trim-jacquard-cotton-nighty",
    name: "R3073 Scallop-Trim Floral Jacquard Cotton Nighty",
    description:
      "Soft jacquard cotton nighty scattered with rose-cluster motifs, styled with a striped placket yoke and scalloped contrast edging on neck and sleeves.",
    categoryId: "cat-cotton",
    fabric: "Premium Jacquard Cotton — soft slub texture",
    washingInstructions:
      "Cold wash separately or with similar light tones. Line dry in shade.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [
      { name: "Peach Blush", hex: "#ECC2B2" },
      { name: "Misty Grey", hex: "#AAB3B2" },
    ],
    images: [
      {
        id: "img-r3073a",
        url: "/images/catalog/cotton/R3073A-peach.jpeg",
        alt: "REMY R3073A Peach Blush Scallop-Trim Jacquard Cotton Nighty",
        label: "Peach Blush (R3073A)",
        isPrimary: true,
        sortOrder: 0,
      },
      {
        id: "img-r3073b",
        url: "/images/catalog/cotton/R3073B-grey.jpeg",
        alt: "REMY R3073B Misty Grey Scallop-Trim Jacquard Cotton Nighty",
        label: "Misty Grey (R3073B)",
        isPrimary: false,
        sortOrder: 1,
      },
    ],
    stock: 15,
    isFeatured: 1,
    isBestseller: 1,
    isPlaceholder: 0,
  },
  {
    id: "prod-ctn-r3074a",
    sku: "R3074A",
    slug: "r3074a-buttercream-lace-jacquard-cotton-nighty",
    name: "R3074A Buttercream Crochet-V Jacquard Cotton Nighty",
    description:
      "Buttercream textured jacquard cotton nighty printed with dainty wildflowers, framed by a crochet-lace V-neckline and contrast double-row V-yoke.",
    categoryId: "cat-cotton",
    fabric: "Premium Jacquard Cotton — breathable soft finish",
    washingInstructions:
      "Gentle cold wash. Dry in shade; warm iron inside out.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [{ name: "Buttercream Ivory", hex: "#EBDCB8" }],
    images: [
      {
        id: "img-r3074a",
        url: "/images/catalog/cotton/R3074A-buttercream.jpeg",
        alt: "REMY R3074A Buttercream Crochet-V Jacquard Cotton Nighty",
        label: "Buttercream Ivory (R3074A)",
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    stock: 12,
    isFeatured: 0,
    isBestseller: 0,
    isPlaceholder: 0,
  },
  {
    id: "prod-ctn-r3071a",
    sku: "R3071A",
    slug: "r3071a-dusty-mauve-jacquard-cotton-nighty",
    name: "R3071A Dusty Mauve Botanical Jacquard Cotton Nighty",
    description:
      "Dusty mauve textured jacquard cotton nighty in a tonal botanical print with a stitched round-notch button placket for effortless everyday ease.",
    categoryId: "cat-cotton",
    fabric: "Premium Jacquard Cotton — soft everyday comfort",
    washingInstructions:
      "Gentle cold wash. Dry in shade; avoid bleach.",
    price: LAUNCH_MRP,
    discountedPrice: LAUNCH_SALE_PRICE,
    sizes: LAUNCH_SIZES,
    colours: [{ name: "Dusty Mauve", hex: "#CBB8B8" }],
    images: [
      {
        id: "img-r3071a",
        url: "/images/catalog/cotton/R3071A-mauve.jpeg",
        alt: "REMY R3071A Dusty Mauve Botanical Jacquard Cotton Nighty",
        label: "Dusty Mauve (R3071A)",
        isPrimary: true,
        sortOrder: 0,
      },
    ],
    stock: 12,
    isFeatured: 0,
    isBestseller: 0,
    isPlaceholder: 0,
  },

  // ---------- PLACEHOLDER SLOTS FOR UPCOMING LINEN & KAFTANS ----------
  {
    id: "prod-lin-01",
    sku: "REMY-LIN-01",
    slug: "linen-nighty-placeholder-01",
    name: "Linen Nighty — Placeholder 01",
    description:
      "Neutral product slot ready for final garment photography, description, and pricing in Admin.",
    categoryId: "cat-linen",
    fabric: "Linen (Exact fabric composition will be updated with photos)",
    washingInstructions:
      "Gentle cold wash recommended. Garment-specific care details will be updated with photography.",
    price: null,
    discountedPrice: null,
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colours: [
      { name: "Warm Ivory (Placeholder)", hex: "#F9F7F3" },
      { name: "Dusty Rose (Placeholder)", hex: "#E7D0CA" },
      { name: "Muted Sage (Placeholder)", hex: "#747C61" },
    ],
    images: [],
    stock: 10,
    isFeatured: 0,
    isBestseller: 0,
    isPlaceholder: 1,
  },
  {
    id: "prod-lin-02",
    sku: "REMY-LIN-02",
    slug: "linen-nighty-placeholder-02",
    name: "Linen Nighty — Placeholder 02",
    description:
      "Neutral product slot ready for final garment photography, description, and pricing in Admin.",
    categoryId: "cat-linen",
    fabric: "Linen (Exact fabric composition will be updated with photos)",
    washingInstructions:
      "Gentle cold wash recommended. Garment-specific care details will be updated with photography.",
    price: null,
    discountedPrice: null,
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colours: [
      { name: "Warm Ivory (Placeholder)", hex: "#F9F7F3" },
      { name: "Dusty Rose (Placeholder)", hex: "#E7D0CA" },
      { name: "Muted Sage (Placeholder)", hex: "#747C61" },
    ],
    images: [],
    stock: 10,
    isFeatured: 0,
    isBestseller: 0,
    isPlaceholder: 1,
  },
  {
    id: "prod-kft-01",
    sku: "REMY-KFT-01",
    slug: "kaftan-placeholder-01",
    name: "Kaftan — Placeholder 01",
    description:
      "Neutral product slot ready for final garment photography, description, and pricing in Admin.",
    categoryId: "cat-kaftans",
    fabric: "Relaxed Kaftan Drape (Details to be updated with photos)",
    washingInstructions:
      "Gentle cold wash recommended. Garment-specific care details will be updated with photography.",
    price: null,
    discountedPrice: null,
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colours: [
      { name: "Warm Ivory (Placeholder)", hex: "#F9F7F3" },
      { name: "Dusty Rose (Placeholder)", hex: "#E7D0CA" },
      { name: "Muted Sage (Placeholder)", hex: "#747C61" },
    ],
    images: [],
    stock: 10,
    isFeatured: 0,
    isBestseller: 0,
    isPlaceholder: 1,
  },
  {
    id: "prod-kft-02",
    sku: "REMY-KFT-02",
    slug: "kaftan-placeholder-02",
    name: "Kaftan — Placeholder 02",
    description:
      "Neutral product slot ready for final garment photography, description, and pricing in Admin.",
    categoryId: "cat-kaftans",
    fabric: "Relaxed Kaftan Drape (Details to be updated with photos)",
    washingInstructions:
      "Gentle cold wash recommended. Garment-specific care details will be updated with photography.",
    price: null,
    discountedPrice: null,
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colours: [
      { name: "Warm Ivory (Placeholder)", hex: "#F9F7F3" },
      { name: "Dusty Rose (Placeholder)", hex: "#E7D0CA" },
      { name: "Muted Sage (Placeholder)", hex: "#747C61" },
    ],
    images: [],
    stock: 10,
    isFeatured: 0,
    isBestseller: 0,
    isPlaceholder: 1,
  },
];
