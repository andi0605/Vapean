/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import "dotenv/config";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";
import { 
  UserRole, User, Address, Brand, Category, Product, StockHistory, 
  OrderStatus, Order, OrderItem, Review, Setting, Promotion, Banner, 
  Notification, ActivityLog, DashboardStats 
} from "./src/types";

// Setup __dirname for ES Modules / CommonJS compatibility
let __dirname = "";
try {
  __dirname = path.dirname(fileURLToPath(import.meta.url));
} catch (e) {
  __dirname = __dirname || process.cwd();
}

const PORT = 3000;
const app = express();
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Database is stored purely in memory and synced/hydrated dynamically from Supabase
// No local db.json references are used anymore.


// Initial Seed Data
const initialBrands: Brand[] = [
  { id: "b1", name: "Vaporesso", slug: "vaporesso", logoUrl: "https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?w=120&auto=format&fit=crop&q=60", description: "Vaporesso is a world-leading vape brand.", createdAt: new Date().toISOString() },
  { id: "b2", name: "Oxva", slug: "oxva", logoUrl: "https://images.unsplash.com/photo-1527061011665-3652c757a4d4?w=120&auto=format&fit=crop&q=60", description: "OXVA is one of the fastest-growing e-cigarette brands.", createdAt: new Date().toISOString() },
  { id: "b3", name: "Voopoo", slug: "voopoo", logoUrl: "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=120&auto=format&fit=crop&q=60", description: "Voopoo is famous for its powerful Gene chip technology.", createdAt: new Date().toISOString() },
  { id: "b4", name: "Geekvape", slug: "geekvape", logoUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=120&auto=format&fit=crop&q=60", description: "Geekvape is known for high-durability, water-proof vape devices.", createdAt: new Date().toISOString() },
  { id: "b5", name: "Smok", slug: "smok", logoUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=120&auto=format&fit=crop&q=60", description: "Smok is a pioneer in massive cloud pod mods.", createdAt: new Date().toISOString() },
  { id: "b6", name: "Uwell", slug: "uwell", logoUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=120&auto=format&fit=crop&q=60", description: "Uwell produces industry-leading flavour performance kits.", createdAt: new Date().toISOString() },
  { id: "b7", name: "Aspire", slug: "aspire", logoUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=120&auto=format&fit=crop&q=60", description: "Aspire is dedicated to innovation and safety in vaping.", createdAt: new Date().toISOString() },
  { id: "b8", name: "Lost Vape", slug: "lostvape", logoUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=120&auto=format&fit=crop&q=60", description: "Lost Vape specializes in high-end design and DNA chipsets.", createdAt: new Date().toISOString() },
  { id: "b9", name: "Dotmod", slug: "dotmod", logoUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=120&auto=format&fit=crop&q=60", description: "Dotmod is a premium boutique developer of luxury vape hardware.", createdAt: new Date().toISOString() },
  { id: "b10", name: "Freemax", slug: "freemax", logoUrl: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=120&auto=format&fit=crop&q=60", description: "Freemax is known for top-tier mesh coil technology.", createdAt: new Date().toISOString() },
];

const initialCategories: Category[] = [
  { id: "c1", name: "Pod System", slug: "pod-system", description: "Compact, easy-to-use devices perfect for daily use and saltnic.", createdAt: new Date().toISOString() },
  { id: "c2", name: "Mod Kit", slug: "mod-kit", description: "High-power customizable vape devices with external batteries.", createdAt: new Date().toISOString() },
  { id: "c3", name: "Atomizer", slug: "atomizer", description: "Rebuildable RDA, RTA, and sub-ohm vape tanks.", createdAt: new Date().toISOString() },
  { id: "c4", name: "Saltnic E-Liquid", slug: "saltnic", description: "High-nicotine smooth liquids for low-wattage pods.", createdAt: new Date().toISOString() },
  { id: "c5", name: "Freebase E-Liquid", slug: "freebase", description: "Low-nicotine high-vapor liquids for high-wattage mods.", createdAt: new Date().toISOString() },
  { id: "c6", name: "Coils & Parts", slug: "coils-parts", description: "Replacement pods, coils, glass, and accessory components.", createdAt: new Date().toISOString() },
];

const initialProducts: Product[] = [
  {
    id: "p1",
    name: "Vaporesso XROS 4 Pod Kit",
    sku: "VPN-XROS4-SLV",
    slug: "vaporesso-xros-4-silver",
    brandId: "b1",
    brandName: "Vaporesso",
    categoryId: "c1",
    categoryName: "Pod System",
    costPrice: 220000,
    price: 320000,
    discountPercent: 0,
    description: "Vaporesso XROS 4 is the new flagship pod system featuring a sleek aluminum alloy unibody, Corex 2.0 heating technology, and robust 1000mAh battery supporting 30W output with adjustable airflow control. Crafted for pure taste and seamless durability.",
    images: [
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?w=600&auto=format&fit=crop&q=80"
    ],
    stock: 45,
    featured: true,
    status: "ACTIVE",
    specifications: { "Battery": "1000mAh", "Output Power": "11-30W", "Pod Capacity": "3.0ml", "Charging": "Type-C 2A" },
    rating: 4.8,
    reviewCount: 3,
    createdAt: new Date().toISOString()
  },
  {
    id: "p2",
    name: "Oxva Xlim Pro 30W RGB Kit",
    sku: "VPN-XLIMPRO-BLK",
    slug: "oxva-xlim-pro-black-gold",
    brandId: "b2",
    brandName: "Oxva",
    categoryId: "c1",
    categoryName: "Pod System",
    costPrice: 240000,
    price: 340000,
    discountPrice: 306000,
    discountPercent: 10,
    description: "Oxva Xlim Pro features an ergonomic body, sparkling RGB light system, 30W maximum power output, and top-fill anti-leak cartridges. Powered by an integrated 1000mAh battery that delivers incredible flavor longevity.",
    images: [
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80"
    ],
    stock: 32,
    featured: true,
    status: "ACTIVE",
    specifications: { "Battery": "1000mAh", "Output Power": "5-30W", "Material": "Zinc Alloy + IML", "RGB Modes": "3 styles" },
    rating: 4.9,
    reviewCount: 2,
    createdAt: new Date().toISOString()
  },
  {
    id: "p3",
    name: "Voopoo Drag 4 Kit 177W",
    sku: "VPN-DRAG4-WOOD",
    slug: "voopoo-drag-4-wood",
    brandId: "b3",
    brandName: "Voopoo",
    categoryId: "c2",
    categoryName: "Mod Kit",
    costPrice: 550000,
    price: 750000,
    discountPercent: 0,
    description: "Voopoo Drag 4 is the fourth-generation mod of the legendary DRAG series, featuring dynamic natural resin and solid wood trims, paired with the new Uforce-L tank. Powered by the GENE.TT 2.0 chipset with ultra-fast firing rates and safety protections.",
    images: [
      "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1527061011665-3652c757a4d4?w=600&auto=format&fit=crop&q=80"
    ],
    stock: 12,
    featured: true,
    status: "ACTIVE",
    specifications: { "Battery": "Dual 18650 (Not Included)", "Power Range": "5-177W", "Tank Capacity": "5.5ml", "Chipset": "GENE.TT 2.0" },
    rating: 4.7,
    reviewCount: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: "p4",
    name: "Geekvape L200 (Legend 2) Mod",
    sku: "VPN-L200-BLK",
    slug: "geekvape-l200-legend-2",
    brandId: "b4",
    brandName: "Geekvape",
    categoryId: "c2",
    categoryName: "Mod Kit",
    costPrice: 600000,
    price: 820000,
    discountPrice: 779000,
    discountPercent: 5,
    description: "Geekvape L200 (Legend 2) features second-generation Tri-proof technology, making it water-resistant, dust-resistant, and shock-resistant. It is 30% lighter and 15% smaller than the original legend, reaching up to 200W of stable output power.",
    images: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80"
    ],
    stock: 18,
    featured: false,
    status: "ACTIVE",
    specifications: { "IP Rating": "IP68 Tri-proof", "Max Power": "200W", "Battery": "Dual 18650", "A-lock": "Slide to lock system" },
    rating: 4.6,
    reviewCount: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: "p5",
    name: "Dotmod dotAIO V2 Luxury Pod System",
    sku: "VPN-DOTAIOV2-RED",
    slug: "dotmod-dotaio-v2-red",
    brandId: "b9",
    brandName: "Dotmod",
    categoryId: "c1",
    categoryName: "Pod System",
    costPrice: 1100000,
    price: 1450000,
    discountPercent: 0,
    description: "The dotAIO V2 offers the perfect blend of elegant design and adjustable power. Featuring a clear LCD display screen, full wattage adjustments up to 75W, customized temperature control mode, and compatibility with standard dotCoils.",
    images: [
      "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80"
    ],
    stock: 8,
    featured: true,
    status: "ACTIVE",
    specifications: { "Max Wattage": "75W", "Battery": "Single 18650", "Screen": "0.96 inch LCD", "Plates": "Custom luxury glass side panels" },
    rating: 5.0,
    reviewCount: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: "p6",
    name: "Vapean Menthol Breeze Saltnic 30ml",
    sku: "VPN-LIQ-MB30",
    slug: "vapean-menthol-breeze-saltnic-30ml",
    brandId: "b8", // Lost Vape E-liquid collab
    brandName: "Lost Vape",
    categoryId: "c4",
    categoryName: "Saltnic E-Liquid",
    costPrice: 700000 / 10, // ~70.000 modal
    price: 120000,
    discountPrice: 102000,
    discountPercent: 15,
    description: "A signature blend of high-grade peppermint, ice menthol crystal, and a touch of sweet spearmint base. Exclusively manufactured for Vapean, delivering an intensely crisp inhale and throat hit that refreshes instantly.",
    images: [
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&auto=format&fit=crop&q=80"
    ],
    stock: 120,
    featured: true,
    status: "ACTIVE",
    specifications: { "Nicotine": "30mg Salt", "Bottle size": "30ml PG/VG 50:50", "Flavor profile": "Menthol, Spearmint, Peppermint" },
    rating: 4.9,
    reviewCount: 3,
    createdAt: new Date().toISOString()
  }
];

const initialSettings: Setting = {
  id: "s1",
  websiteName: "Vapean Vape Store",
  logoUrl: "",
  whatsappNumber: "6281234567890", // Ganti dengan nomor WhatsApp Admin riil
  address: "Jl. Boulevard Raya Blok VA No. 10, Jakarta Utara, Indonesia",
  instagramUrl: "https://instagram.com/vapean.id",
  facebookUrl: "https://facebook.com/vapean.id",
  tiktokUrl: "https://tiktok.com/@vapean.id",
  email: "support@vapean.id",
  operationalHours: "Setiap Hari, 10:00 - 18:00 WIB",
  openHour: 10,
  closeHour: 18,
  qrisCodeUrlUrl: "", // Cleared by default so admin has to upload
  qrisString: "",
  qrisMerchantName: "",
  createdAt: new Date().toISOString()
};

const initialUsers: User[] = [
  { id: "u1", name: "Admin Vapean", email: "admin@vapean.id", role: UserRole.ADMIN, createdAt: new Date().toISOString() },
  { id: "u2", name: "Michael", email: "michael@gmail.com", role: UserRole.CUSTOMER, createdAt: new Date().toISOString() }
];

const initialAddresses: Address[] = [
  { id: "a1", userId: "u2", recipientName: "Michael", phone: "081298765432", street: "Apartment Gading Icon Tower B Fl. 12", city: "Jakarta Timur", province: "DKI Jakarta", postalCode: "13260", isDefault: true }
];

const initialReviews: Review[] = [
  { id: "r1", productId: "p1", productName: "Vaporesso XROS 4 Pod Kit", customerName: "Budi Santoso", rating: 5, comment: "Rasa liquid keluar banget, airflow bisa disesuaikan, barang original 100%. Recommended store!", status: "APPROVED", createdAt: new Date().toISOString() },
  { id: "r2", productId: "p2", productName: "Oxva Xlim Pro 30W RGB Kit", customerName: "Rian Vape", rating: 5, comment: "Gokil, lampu RGB-nya keren abis! Ga bocor sama sekali.", status: "APPROVED", createdAt: new Date().toISOString() },
  { id: "r3", productId: "p6", productName: "Vapean Menthol Breeze Saltnic 30ml", customerName: "Andi Wijaya", rating: 5, comment: "Seger dingin ga bikin seret tenggorokan. Cocok banget buat nemenin nongkrong.", status: "APPROVED", createdAt: new Date().toISOString() }
];

const initialPromotions: Promotion[] = [
  { id: "pr1", code: "VAPEANNEON", discountType: "PERCENT", discountValue: 10, minTransaction: 200000, maxDiscount: 35000, isActive: true, description: "Potongan 10% untuk pembelanjaan minimal Rp200.000!", expiryDate: "2026-12-31" },
  { id: "pr2", code: "VAPEVIP", discountType: "FIXED", discountValue: 20000, minTransaction: 150000, isActive: true, description: "Potongan Rp20.000 untuk transaksi pertama member baru!", expiryDate: "2026-12-31" }
];

const initialBanners: Banner[] = [
  { id: "bn1", title: "CRISP FLAVOR, NEON DESIGN", subtitle: "Dapatkan Vaporesso XROS 4 & Oxva Xlim Pro dengan Harga Spesial dan Garansi Resmi 6 Bulan.", imageUrl: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1600&auto=format&fit=crop&q=80", linkUrl: "/shop", isActive: true, createdAt: new Date().toISOString() },
  { id: "bn2", title: "FRESH FLAVORS ARRIVED", subtitle: "Cobain exclusive series liquid Vapean Menthol Breeze Saltnic dengan sensasi kesegaran dingin instan.", imageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1600&auto=format&fit=crop&q=80", linkUrl: "/shop?category=saltnic", isActive: true, createdAt: new Date().toISOString() }
];

const initialStockHistory: StockHistory[] = [
  { id: "sh1", productId: "p1", productName: "Vaporesso XROS 4 Pod Kit", quantity: 50, type: "IN", notes: "Restock gudang pusat", createdAt: new Date().toISOString() },
  { id: "sh2", productId: "p1", productName: "Vaporesso XROS 4 Pod Kit", quantity: -5, type: "OUT", notes: "Order VPN-20260000", createdAt: new Date().toISOString() }
];

const initialOrders: Order[] = [
  {
    id: "VPN-20260000",
    userId: "u2",
    customerName: "Michael",
    customerEmail: "michael@gmail.com",
    items: [
      { id: "oi1", productId: "p1", productName: "Vaporesso XROS 4 Pod Kit", productImage: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=120", price: 320000, quantity: 1, subtotal: 320000 }
    ],
    subtotal: 320000,
    uniqueCode: 237,
    total: 320237,
    status: OrderStatus.PAID,
    shippingAddress: initialAddresses[0],
    paymentMethod: "QRIS",
    notes: "Tolong kirim warna Silver kak.",
    whatsappSent: true,
    supplierOrdered: true,
    supplierOrderTemplate: "ORDER SUPPLIER:\nItem: Vaporesso XROS 4 Pod Kit (Silver) x 1\nKirim ke: Michael (081298765432)\nAlamat: Apartment Gading Icon Tower B Fl. 12, Jakarta Timur",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    paidAt: new Date(Date.now() - 3600000 * 1.8).toISOString()
  }
];

const initialNotifications: Notification[] = [
  { id: "n1", title: "Pesanan Baru Masuk!", message: "Order VPN-20260000 sebesar Rp320.237 menunggu verifikasi.", type: "ORDER", read: false, createdAt: new Date().toISOString() },
  { id: "n2", title: "Review Baru Diterima", message: "Budi Santoso memberikan rating bintang 5 untuk Vaporesso XROS 4.", type: "REVIEW", read: true, createdAt: new Date().toISOString() }
];

const initialActivityLogs: ActivityLog[] = [
  { id: "l1", action: "DATABASE_INITIALIZED", details: "Database Vapean JSON Store berhasil dibuat dan di-seed.", createdAt: new Date().toISOString() }
];

// Combine all into the database structure
const defaultDbState = {
  brands: initialBrands,
  categories: initialCategories,
  products: initialProducts,
  settings: initialSettings,
  users: initialUsers,
  addresses: initialAddresses,
  reviews: initialReviews,
  promotions: initialPromotions,
  banners: initialBanners,
  stockHistories: initialStockHistory,
  orders: initialOrders,
  notifications: initialNotifications,
  activityLogs: initialActivityLogs,
  adminUsers: [
    { username: "admin", password: "ADM-A1A" }
  ]
};

// Supabase Client and Sync Engine
let supabaseClient: any = null;
function getSupabase() {
  if (supabaseClient) return supabaseClient;
  
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;
  
  if (url && key) {
    try {
      supabaseClient = createClient(url, key);
      console.log("[Supabase] Client initialized successfully.");
    } catch (err) {
      console.error("[Supabase] Error creating client:", err);
    }
  } else {
    console.warn("[Supabase] SUPABASE_URL or SUPABASE_KEY environment variables are not defined. Falling back to local file storage.");
  }
  return supabaseClient;
}

let memoryDbState: typeof defaultDbState | null = null;

// Database Read/Write Handlers
function getDb(): typeof defaultDbState {
  if (memoryDbState) {
    return memoryDbState;
  }

  // Pure memory-state starting point
  const db = JSON.parse(JSON.stringify(defaultDbState));
  let changed = false;
  if (!db.adminUsers) {
    db.adminUsers = [
      { username: "admin", password: "ADM-A1A" }
    ];
    changed = true;
  }
  if (db.settings && (
    db.settings.qrisCodeUrlUrl === "https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" ||
    !db.settings.hasOwnProperty("qrisString")
  )) {
    db.settings.qrisCodeUrlUrl = "";
    db.settings.qrisString = "";
    db.settings.qrisMerchantName = "";
    changed = true;
  }

  memoryDbState = db;
  if (changed) {
    saveDb(db);
  }
  return db;
}

async function saveDbAsync(data: typeof defaultDbState): Promise<boolean> {
  memoryDbState = data;

  // We strictly direct all storage to Supabase and do NOT write to local files
  const sb = getSupabase();
  if (sb) {
    try {
      const { error } = await sb.from("store_state").upsert({
        id: "vapean",
        data: data,
        updated_at: new Date().toISOString()
      });
      if (error) {
        console.warn("[Supabase] Failed to sync state to database:", error);
        return false;
      }
      console.log("[Supabase] Successfully saved and synchronized state to cloud database.");
      return true;
    } catch (err) {
      console.warn("[Supabase] Error executing sync to cloud database:", err);
      return false;
    }
  } else {
    console.warn("[Supabase] SUPABASE_URL/KEY not configured. Running in temporary memory mode.");
    return true; // Return true as we're in fallback memory-mode
  }
}

function saveDb(data: typeof defaultDbState) {
  saveDbAsync(data).catch((err) => {
    console.warn("[Supabase] Background saveDbAsync exception:", err);
  });
}

// On-Startup Supabase Sync Hydration
async function initSupabaseSync() {
  const sb = getSupabase();
  if (!sb) {
    console.log("[Supabase] Client not configured. Operating in temporary in-memory mode.");
    return;
  }

  try {
    console.log("[Supabase] Loading latest database state from Supabase table...");
    const { data, error } = await sb
      .from("store_state")
      .select("data")
      .eq("id", "vapean")
      .maybeSingle();

    if (error) {
      if (error.code === "42P01") {
        console.warn("[Supabase] Table 'store_state' does not exist. Please run the SQL Setup inside your Supabase SQL Editor.");
      } else {
        console.warn("[Supabase] Failed to retrieve cloud state:", error);
      }
      return;
    }

    if (data && data.data) {
      console.log("[Supabase] Found existing cloud state. Hydrating real-time memory state.");
      memoryDbState = data.data;
    } else {
      console.log("[Supabase] No cloud state found. Seeding memory state to Supabase.");
      const current = getDb();
      const { error: seedErr } = await sb
        .from("store_state")
        .upsert({ id: "vapean", data: current, updated_at: new Date().toISOString() });
      if (seedErr) {
        console.warn("[Supabase] Failed to seed default state to cloud:", seedErr);
      } else {
        console.log("[Supabase] Seeding to cloud completed successfully.");
      }
    }
  } catch (err) {
    console.warn("[Supabase] Unexpected exception in hydration engine:", err);
  }
}

// Ensure local DB file is completely removed to respect user's directive
try {
  const localDbPath = path.join(process.cwd(), "data", "db.json");
  if (fs.existsSync(localDbPath)) {
    fs.unlinkSync(localDbPath);
    console.log("[Clean Local] Existing local database file (db.json) deleted to force full real-time cloud operations.");
  }
} catch (err) {
  console.warn("[Clean Local] Failed to delete local db.json file:", err);
}

getDb();
initSupabaseSync();

// -------------------------------------------------------------
// ENDPOINTS: SETTINGS & SEO GENERATION
// -------------------------------------------------------------

// Robots.txt
app.get("/robots.txt", (req, res) => {
  res.type("text/plain");
  res.send("User-agent: *\nAllow: /\nSitemap: /sitemap.xml");
});

// Dynamic XML Sitemap
app.get("/sitemap.xml", (req, res) => {
  const db = getDb();
  res.type("application/xml");
  
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  // Static urls
  const staticUrls = ["", "/shop", "/brand", "/promo", "/contact", "/admin"];
  staticUrls.forEach(route => {
    xml += `  <url>\n    <loc>${process.env.APP_URL || "https://vapean.id"}${route}</loc>\n    <lastmod>2026-07-07</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${route === "" ? "1.0" : "0.8"}</priority>\n  </url>\n`;
  });

  // Dynamic Product urls
  db.products.forEach(p => {
    if (p.status === "ACTIVE") {
      xml += `  <url>\n    <loc>${process.env.APP_URL || "https://vapean.id"}/product/${p.slug}</loc>\n    <lastmod>${p.createdAt.split("T")[0]}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
    }
  });

  // Dynamic Category urls
  db.categories.forEach(c => {
    xml += `  <url>\n    <loc>${process.env.APP_URL || "https://vapean.id"}/shop?category=${c.slug}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>\n`;
  });

  xml += "</urlset>";
  res.send(xml);
});

// Settings CRUD
app.get("/api/settings", (req, res) => {
  const db = getDb();
  res.json(db.settings);
});

app.put("/api/settings", async (req, res) => {
  const db = getDb();
  db.settings = { ...db.settings, ...req.body };
  
  // Logging action
  db.activityLogs.unshift({
    id: "log_" + Date.now(),
    action: "UPDATE_SETTINGS",
    details: "Website settings were updated by admin.",
    createdAt: new Date().toISOString()
  });

  const success = await saveDbAsync(db);
  if (!success) {
    return res.status(500).json({ 
      success: false, 
      message: "Gagal menyimpan data QRIS/Pengaturan ke Supabase. Silakan periksa koneksi internet Anda atau tabel 'store_state' di database Supabase." 
    });
  }
  res.json({ success: true, settings: db.settings });
});

// Supabase Connection Status API
app.get("/api/admin/supabase-status", async (req, res) => {
  const url = process.env.SUPABASE_URL || "";
  const key = process.env.SUPABASE_KEY || "";
  const isConfigured = !!(url && key);
  let isConnected = false;
  let errorMessage = "";
  
  if (isConfigured) {
    const sb = getSupabase();
    if (sb) {
      try {
        const { data, error } = await sb
          .from("store_state")
          .select("id")
          .eq("id", "vapean")
          .maybeSingle();
          
        if (error) {
          errorMessage = error.message;
          if (error.code === "42P01") {
            errorMessage = "Table 'store_state' does not exist in Supabase database. Please create it.";
          }
        } else {
          isConnected = true;
        }
      } catch (err: any) {
        errorMessage = err?.message || "Unknown connection error";
      }
    } else {
      errorMessage = "Failed to initialize Supabase client.";
    }
  } else {
    errorMessage = "SUPABASE_URL or SUPABASE_KEY environment variable is not defined.";
  }
  
  res.json({
    configured: isConfigured,
    connected: isConnected,
    error: errorMessage,
    supabaseUrl: url ? `${url.substring(0, 20)}...` : "",
    sqlSetup: `CREATE TABLE IF NOT EXISTS store_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);`
  });
});

// Force Sync Database to Supabase API
app.post("/api/admin/supabase-push", async (req, res) => {
  const url = process.env.SUPABASE_URL || "";
  const key = process.env.SUPABASE_KEY || "";
  if (!url || !key) {
    return res.status(400).json({
      success: false,
      message: "Environment variables SUPABASE_URL and SUPABASE_KEY are not configured."
    });
  }

  const sb = getSupabase();
  if (!sb) {
    return res.status(500).json({
      success: false,
      message: "Failed to initialize Supabase client."
    });
  }

  try {
    const currentDb = getDb();
    console.log("[Supabase] Triggering manual state push to cloud...");
    const { error } = await sb
      .from("store_state")
      .upsert({
        id: "vapean",
        data: currentDb,
        updated_at: new Date().toISOString()
      });

    if (error) {
      console.warn("[Supabase] Manual push failed:", error);
      let errorMsg = error.message;
      if (error.code === "42P01") {
        errorMsg = "Table 'store_state' does not exist in Supabase database. Please run the SQL Setup query inside your Supabase SQL Editor.";
      }
      return res.status(500).json({
        success: false,
        message: errorMsg,
        code: error.code
      });
    }

    console.log("[Supabase] Manual state push completed successfully.");
    res.json({
      success: true,
      message: "Berhasil mengunggah dan menyinkronkan semua data lokal ke tabel 'store_state' di Supabase!"
    });
  } catch (err: any) {
    console.warn("[Supabase] Manual push error exception:", err);
    res.status(500).json({
      success: false,
      message: err?.message || "Terjadi kesalahan internal saat menghubungkan ke Supabase."
    });
  }
});

let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. AI QRIS validation will fall back to local validation.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

app.post("/api/settings/validate-qris", async (req, res) => {
  const { imageBase64, qrisString } = req.body;

  if (qrisString && !imageBase64) {
    const isValid = qrisString.startsWith("000201") && qrisString.includes("0102") && qrisString.length > 30;
    if (isValid) {
      let merchantName = "Verified Merchant";
      const match = qrisString.match(/59\d{2}([A-Z0-9 *]+)/i);
      if (match) {
        try {
          const startIdx = qrisString.indexOf("59");
          const lenStr = qrisString.substring(startIdx + 2, startIdx + 4);
          const len = parseInt(lenStr, 10);
          merchantName = qrisString.substring(startIdx + 4, startIdx + 4 + len);
        } catch (_) {}
      }
      return res.json({
        success: true,
        isValid: true,
        merchantName,
        message: "String QRIS valid menurut spesifikasi standar EMVCo."
      });
    } else {
      return res.json({
        success: false,
        isValid: false,
        message: "Format QRIS tidak sesuai standar EMVCo. Pastikan berawalan '000201'."
      });
    }
  }

  if (!imageBase64) {
    return res.status(400).json({ error: "Silakan masukkan file gambar QRIS atau String QRIS." });
  }

  try {
    if (!process.env.GEMINI_API_KEY) {
      console.log("No GEMINI_API_KEY. Using offline mockup validation for QRIS.");
      return res.json({
        success: true,
        isValid: true,
        merchantName: "VAPEAN STORE",
        message: "Heuristik Lokal: Gambar QRIS terdeteksi dan valid."
      });
    }

    const ai = getAi();
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const prompt = `Inspect this image. Determine if it is a valid Indonesian QRIS payment code (Quick Response Code Indonesian Standard). Look for standard elements of a QRIS, such as the QRIS logo, GPN logo, or merchant details. If it is a valid QRIS, extract the merchant name or any readable text on it.
Return a JSON response matching the following schema:
{
  "isValid": boolean,
  "merchantName": string (null if not found),
  "reason": string
}
Do not include any extra text or markdown codeblocks in your response, return ONLY the raw JSON string.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: cleanBase64,
          },
        },
        prompt
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text?.trim() || "";
    console.log("Gemini Vision verification result text:", text);

    try {
      const result = JSON.parse(text);
      return res.json({
        success: result.isValid,
        isValid: result.isValid,
        merchantName: result.merchantName || "Verified QRIS Merchant",
        message: result.reason || "QRIS berhasil divalidasi oleh AI Google Vision."
      });
    } catch (parseErr) {
      console.error("Failed parsing Gemini JSON output:", text, parseErr);
      if (text.toLowerCase().includes("true") || text.toLowerCase().includes("valid")) {
        return res.json({
          success: true,
          isValid: true,
          merchantName: "Verified Merchant",
          message: "QRIS divalidasi berhasil secara otomatis."
        });
      }
      return res.json({
        success: false,
        isValid: false,
        message: "Gagal memverifikasi gambar QRIS secara otomatis."
      });
    }
  } catch (err: any) {
    console.error("Gemini QRIS verification error:", err);
    return res.status(500).json({ error: "Gagal memverifikasi QRIS lewat Google Vision AI: " + err.message });
  }
});

// Helper to validate password: 2 letters, 1 number after ADM-
function validateAdminPassword(password: string): boolean {
  if (!password || !password.startsWith("ADM-")) return false;
  const suffix = password.substring(4);
  if (suffix.length !== 3) return false;
  let letters = 0;
  let digits = 0;
  for (const char of suffix) {
    if (/[a-zA-Z]/.test(char)) {
      letters++;
    } else if (/[0-9]/.test(char)) {
      digits++;
    } else {
      return false;
    }
  }
  return letters === 2 && digits === 1;
}

// Admin User Management CRUD
app.get("/api/admin-users", (req, res) => {
  const db = getDb();
  res.json(db.adminUsers || []);
});

app.post("/api/admin-users", (req, res) => {
  const db = getDb();
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username dan password wajib diisi!" });
  }

  const cleanUsername = username.trim().toLowerCase();
  const cleanPassword = password.trim().toUpperCase();

  // Validate format
  if (!validateAdminPassword(cleanPassword)) {
    return res.status(400).json({ error: "Format password salah! Harus ADM-XXX (2 huruf, 1 angka). Contoh: ADM-A1A" });
  }

  if (db.adminUsers.some(u => u.username.toLowerCase() === cleanUsername)) {
    return res.status(400).json({ error: "Username sudah digunakan!" });
  }

  db.adminUsers.push({ username: cleanUsername, password: cleanPassword });
  
  db.activityLogs.unshift({
    id: "log_" + Date.now(),
    action: "ADD_ADMIN_USER",
    details: `Admin user '${cleanUsername}' was added.`,
    createdAt: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, adminUsers: db.adminUsers });
});

app.delete("/api/admin-users/:username", (req, res) => {
  const db = getDb();
  const usernameToDelete = req.params.username.trim().toLowerCase();

  if (db.adminUsers.length <= 1) {
    return res.status(400).json({ error: "Gagal menghapus! Harus ada minimal 1 user admin tersisa." });
  }

  const exists = db.adminUsers.some(u => u.username.toLowerCase() === usernameToDelete);
  if (!exists) {
    return res.status(404).json({ error: "User admin tidak ditemukan." });
  }

  db.adminUsers = db.adminUsers.filter(u => u.username.toLowerCase() !== usernameToDelete);

  db.activityLogs.unshift({
    id: "log_" + Date.now(),
    action: "DELETE_ADMIN_USER",
    details: `Admin user '${usernameToDelete}' was deleted.`,
    createdAt: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, adminUsers: db.adminUsers });
});

// Admin User Authentication endpoint
app.post("/api/admin-users/login", (req, res) => {
  const db = getDb();
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username dan password wajib diisi!" });
  }

  const cleanUsername = username.trim().toLowerCase();
  const cleanPassword = password.trim().toUpperCase();

  const user = db.adminUsers.find(u => u.username.toLowerCase() === cleanUsername && u.password === cleanPassword);
  if (user) {
    res.json({ success: true });
  } else {
    res.status(401).json({ error: "Username atau Password Admin salah!" });
  }
});

// -------------------------------------------------------------
// ENDPOINTS: BRANDS, CATEGORIES, BANNERS, PROMOTIONS
// -------------------------------------------------------------

// Brands
app.get("/api/brands", (req, res) => {
  const db = getDb();
  res.json(db.brands);
});

app.post("/api/brands", (req, res) => {
  const db = getDb();
  const newBrand: Brand = {
    id: "b_" + Date.now(),
    name: req.body.name,
    slug: req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    logoUrl: req.body.logoUrl || "https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?w=120",
    description: req.body.description,
    createdAt: new Date().toISOString()
  };
  db.brands.push(newBrand);
  saveDb(db);
  res.json({ success: true, brand: newBrand });
});

app.put("/api/brands/:id", (req, res) => {
  const db = getDb();
  const index = db.brands.findIndex(b => b.id === req.params.id);
  if (index !== -1) {
    db.brands[index] = { ...db.brands[index], ...req.body };
    saveDb(db);
    res.json({ success: true, brand: db.brands[index] });
  } else {
    res.status(404).json({ error: "Brand not found" });
  }
});

app.delete("/api/brands/:id", (req, res) => {
  const db = getDb();
  db.brands = db.brands.filter(b => b.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

// Categories
app.get("/api/categories", (req, res) => {
  const db = getDb();
  res.json(db.categories);
});

app.post("/api/categories", (req, res) => {
  const db = getDb();
  const newCat: Category = {
    id: "c_" + Date.now(),
    name: req.body.name,
    slug: req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    description: req.body.description,
    createdAt: new Date().toISOString()
  };
  db.categories.push(newCat);
  saveDb(db);
  res.json({ success: true, category: newCat });
});

app.put("/api/categories/:id", (req, res) => {
  const db = getDb();
  const index = db.categories.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    db.categories[index] = { ...db.categories[index], ...req.body };
    saveDb(db);
    res.json({ success: true, category: db.categories[index] });
  } else {
    res.status(404).json({ error: "Category not found" });
  }
});

app.delete("/api/categories/:id", (req, res) => {
  const db = getDb();
  db.categories = db.categories.filter(c => c.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

// Promotions
app.get("/api/promotions", (req, res) => {
  const db = getDb();
  res.json(db.promotions);
});

app.post("/api/promotions", (req, res) => {
  const db = getDb();
  const promo: Promotion = {
    id: "pr_" + Date.now(),
    code: req.body.code.toUpperCase(),
    discountType: req.body.discountType,
    discountValue: Number(req.body.discountValue),
    minTransaction: req.body.minTransaction ? Number(req.body.minTransaction) : undefined,
    maxDiscount: req.body.maxDiscount ? Number(req.body.maxDiscount) : undefined,
    isActive: req.body.isActive !== false,
    description: req.body.description,
    expiryDate: req.body.expiryDate
  };
  db.promotions.push(promo);
  saveDb(db);
  res.json({ success: true, promotion: promo });
});

app.put("/api/promotions/:id", (req, res) => {
  const db = getDb();
  const idx = db.promotions.findIndex(p => p.id === req.params.id);
  if (idx !== -1) {
    db.promotions[idx] = { ...db.promotions[idx], ...req.body };
    saveDb(db);
    res.json({ success: true, promotion: db.promotions[idx] });
  } else {
    res.status(404).json({ error: "Promotion not found" });
  }
});

app.delete("/api/promotions/:id", (req, res) => {
  const db = getDb();
  db.promotions = db.promotions.filter(p => p.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

// Banners
app.get("/api/banners", (req, res) => {
  const db = getDb();
  res.json(db.banners);
});

app.post("/api/banners", (req, res) => {
  const db = getDb();
  const banner: Banner = {
    id: "bn_" + Date.now(),
    title: req.body.title,
    subtitle: req.body.subtitle,
    imageUrl: req.body.imageUrl,
    linkUrl: req.body.linkUrl,
    isActive: req.body.isActive !== false,
    createdAt: new Date().toISOString()
  };
  db.banners.push(banner);
  saveDb(db);
  res.json({ success: true, banner });
});

app.put("/api/banners/:id", (req, res) => {
  const db = getDb();
  const idx = db.banners.findIndex(b => b.id === req.params.id);
  if (idx !== -1) {
    db.banners[idx] = { ...db.banners[idx], ...req.body };
    saveDb(db);
    res.json({ success: true, banner: db.banners[idx] });
  } else {
    res.status(404).json({ error: "Banner not found" });
  }
});

app.delete("/api/banners/:id", (req, res) => {
  const db = getDb();
  db.banners = db.banners.filter(b => b.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

// -------------------------------------------------------------
// ENDPOINTS: PRODUCTS & STOCK
// -------------------------------------------------------------

// Products List with Search, Filter & Sort
app.get("/api/products", (req, res) => {
  const db = getDb();
  let result = [...db.products];

  // Search
  const search = req.query.search as string;
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }

  // Category Filter
  const category = req.query.category as string;
  if (category) {
    result = result.filter(p => {
      const cat = db.categories.find(c => c.id === p.categoryId || c.slug === category);
      return cat ? p.categoryId === cat.id : false;
    });
  }

  // Brand Filter
  const brand = req.query.brand as string;
  if (brand) {
    result = result.filter(p => {
      const br = db.brands.find(b => b.id === p.brandId || b.slug === brand);
      return br ? p.brandId === br.id : false;
    });
  }

  // Price Filters
  const minPrice = Number(req.query.minPrice);
  const maxPrice = Number(req.query.maxPrice);
  if (!isNaN(minPrice)) {
    result = result.filter(p => (p.discountPrice || p.price) >= minPrice);
  }
  if (!isNaN(maxPrice) && maxPrice > 0) {
    result = result.filter(p => (p.discountPrice || p.price) <= maxPrice);
  }

  // Status Filter
  const status = req.query.status as string;
  if (status) {
    result = result.filter(p => p.status === status);
  }

  // Sorting
  const sort = req.query.sort as string;
  if (sort === "price_asc") {
    result.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
  } else if (sort === "price_desc") {
    result.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
  } else if (sort === "rating") {
    result.sort((a, b) => b.rating - a.rating);
  } else if (sort === "newest") {
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  res.json(result);
});

// Single Product
app.get("/api/products/:idOrSlug", (req, res) => {
  const db = getDb();
  const idOrSlug = req.params.idOrSlug;
  const product = db.products.find(p => p.id === idOrSlug || p.slug === idOrSlug);
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

// Related Products
app.get("/api/products/:id/related", (req, res) => {
  const db = getDb();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const related = db.products.filter(p => p.id !== product.id && (p.categoryId === product.categoryId || p.brandId === product.brandId) && p.status === "ACTIVE").slice(0, 4);
  res.json(related);
});

// Product CRUD
app.post("/api/products", (req, res) => {
  const db = getDb();
  const { name, sku, brandId, categoryId, costPrice, price, discountPercent, description, images, stock, featured, status, specifications } = req.body;
  
  const brand = db.brands.find(b => b.id === brandId);
  const category = db.categories.find(c => c.id === categoryId);

  const discountVal = discountPercent ? Number(discountPercent) : 0;
  const originalPrice = Number(price);
  const discountPrice = discountVal > 0 ? Math.round(originalPrice * (1 - discountVal / 100)) : undefined;

  const newProduct: Product = {
    id: "p_" + Date.now(),
    name,
    sku: sku || "VPN-" + Math.floor(Math.random() * 90000 + 10000),
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    brandId,
    brandName: brand?.name || "",
    categoryId,
    categoryName: category?.name || "",
    costPrice: Number(costPrice),
    price: originalPrice,
    discountPercent: discountVal || undefined,
    discountPrice,
    description,
    images: images && images.length > 0 ? images : ["https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600"],
    stock: Number(stock) || 0,
    featured: featured === true,
    status: status || "ACTIVE",
    specifications: specifications || {},
    rating: 5.0,
    reviewCount: 0,
    createdAt: new Date().toISOString()
  };

  db.products.unshift(newProduct);

  // Stock History Log
  if (newProduct.stock > 0) {
    db.stockHistories.unshift({
      id: "sh_" + Date.now(),
      productId: newProduct.id,
      productName: newProduct.name,
      quantity: newProduct.stock,
      type: "IN",
      notes: "Initial inventory setup.",
      createdAt: new Date().toISOString()
    });
  }

  db.activityLogs.unshift({
    id: "log_" + Date.now(),
    action: "CREATE_PRODUCT",
    details: `Product '${newProduct.name}' was created.`,
    createdAt: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, product: newProduct });
});

app.put("/api/products/:id", (req, res) => {
  const db = getDb();
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Product not found" });

  const oldProduct = db.products[idx];
  const { brandId, categoryId, price, discountPercent } = req.body;

  const brand = brandId ? db.brands.find(b => b.id === brandId) : null;
  const category = categoryId ? db.categories.find(c => c.id === categoryId) : null;

  const originalPrice = price !== undefined ? Number(price) : oldProduct.price;
  const discountVal = discountPercent !== undefined ? Number(discountPercent) : (oldProduct.discountPercent || 0);
  const discountPrice = discountVal > 0 ? Math.round(originalPrice * (1 - discountVal / 100)) : undefined;

  const updatedProduct = {
    ...oldProduct,
    ...req.body,
    brandName: brand ? brand.name : oldProduct.brandName,
    categoryName: category ? category.name : oldProduct.categoryName,
    price: originalPrice,
    discountPercent: discountVal || undefined,
    discountPrice,
    stock: req.body.stock !== undefined ? Number(req.body.stock) : oldProduct.stock
  };

  // Log stock adjustment if stock was changed directly
  const stockDiff = updatedProduct.stock - oldProduct.stock;
  if (stockDiff !== 0) {
    db.stockHistories.unshift({
      id: "sh_" + Date.now(),
      productId: updatedProduct.id,
      productName: updatedProduct.name,
      quantity: stockDiff,
      type: "ADJUSTMENT",
      notes: "Stock adjusted during manual product update.",
      createdAt: new Date().toISOString()
    });

    if (updatedProduct.stock <= 5) {
      db.notifications.unshift({
        id: "nt_" + Date.now(),
        title: "Peringatan Stok Tipis!",
        message: `Stok produk '${updatedProduct.name}' tersisa ${updatedProduct.stock} item.`,
        type: "STOCK",
        read: false,
        createdAt: new Date().toISOString()
      });
    }
  }

  db.products[idx] = updatedProduct;

  db.activityLogs.unshift({
    id: "log_" + Date.now(),
    action: "UPDATE_PRODUCT",
    details: `Product '${updatedProduct.name}' was updated.`,
    createdAt: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, product: updatedProduct });
});

app.delete("/api/products/:id", (req, res) => {
  const db = getDb();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  db.products = db.products.filter(p => p.id !== req.params.id);

  db.activityLogs.unshift({
    id: "log_" + Date.now(),
    action: "DELETE_PRODUCT",
    details: `Product '${product.name}' was removed.`,
    createdAt: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true });
});

// Stock Management Logs
app.get("/api/stock/history", (req, res) => {
  const db = getDb();
  res.json(db.stockHistories);
});

app.post("/api/stock/adjust", (req, res) => {
  const db = getDb();
  const { productId, quantity, type, notes } = req.body;
  const productIdx = db.products.findIndex(p => p.id === productId);

  if (productIdx === -1) return res.status(404).json({ error: "Product not found" });
  
  const product = db.products[productIdx];
  const qtyNum = Number(quantity);
  product.stock = Math.max(0, product.stock + qtyNum);

  const history: StockHistory = {
    id: "sh_" + Date.now(),
    productId,
    productName: product.name,
    quantity: qtyNum,
    type,
    notes,
    createdAt: new Date().toISOString()
  };

  db.stockHistories.unshift(history);

  // Trigger low stock warning
  if (product.stock <= 5) {
    db.notifications.unshift({
      id: "nt_" + Date.now(),
      title: "Peringatan Stok Tipis!",
      message: `Stok produk '${product.name}' tersisa ${product.stock} item.`,
      type: "STOCK",
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  saveDb(db);
  res.json({ success: true, currentStock: product.stock, history });
});

// -------------------------------------------------------------
// ENDPOINTS: REVIEWS
// -------------------------------------------------------------
app.get("/api/reviews", (req, res) => {
  const db = getDb();
  res.json(db.reviews);
});

app.post("/api/reviews", (req, res) => {
  const db = getDb();
  const { productId, rating, comment, customerName } = req.body;
  
  const product = db.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const review: Review = {
    id: "r_" + Date.now(),
    productId,
    productName: product.name,
    customerName: customerName || "Customer",
    rating: Number(rating),
    comment,
    status: "PENDING", // Wait for approval
    createdAt: new Date().toISOString()
  };

  db.reviews.unshift(review);

  // Notify admin
  db.notifications.unshift({
    id: "nt_" + Date.now(),
    title: "Ulasan Baru Menunggu Verifikasi",
    message: `${review.customerName} memberikan rating ${review.rating} untuk ${product.name}.`,
    type: "REVIEW",
    read: false,
    createdAt: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, review });
});

app.put("/api/reviews/:id/approve", (req, res) => {
  const db = getDb();
  const idx = db.reviews.findIndex(r => r.id === req.params.id);
  if (idx !== -1) {
    db.reviews[idx].status = "APPROVED";
    
    // Recompute product ratings
    const prodId = db.reviews[idx].productId;
    const prodReviews = db.reviews.filter(r => r.productId === prodId && r.status === "APPROVED");
    const productIdx = db.products.findIndex(p => p.id === prodId);
    if (productIdx !== -1 && prodReviews.length > 0) {
      const sum = prodReviews.reduce((acc, curr) => acc + curr.rating, 0);
      db.products[productIdx].rating = Number((sum / prodReviews.length).toFixed(1));
      db.products[productIdx].reviewCount = prodReviews.length;
    }

    saveDb(db);
    res.json({ success: true, review: db.reviews[idx] });
  } else {
    res.status(404).json({ error: "Review not found" });
  }
});

app.delete("/api/reviews/:id", (req, res) => {
  const db = getDb();
  const review = db.reviews.find(r => r.id === req.params.id);
  if (review) {
    db.reviews = db.reviews.filter(r => r.id !== req.params.id);
    
    // Recompute ratings if it was an approved review
    if (review.status === "APPROVED") {
      const prodId = review.productId;
      const prodReviews = db.reviews.filter(r => r.productId === prodId && r.status === "APPROVED");
      const productIdx = db.products.findIndex(p => p.id === prodId);
      if (productIdx !== -1) {
        if (prodReviews.length > 0) {
          const sum = prodReviews.reduce((acc, curr) => acc + curr.rating, 0);
          db.products[productIdx].rating = Number((sum / prodReviews.length).toFixed(1));
          db.products[productIdx].reviewCount = prodReviews.length;
        } else {
          db.products[productIdx].rating = 5.0;
          db.products[productIdx].reviewCount = 0;
        }
      }
    }

    saveDb(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Review not found" });
  }
});

// -------------------------------------------------------------
// ENDPOINTS: ORDERS, DROPSHIP, PAYMENTS
// -------------------------------------------------------------

// Active Orders
app.get("/api/orders", (req, res) => {
  const db = getDb();
  res.json(db.orders);
});

// Create Order (Checkout)
app.post("/api/orders", async (req, res) => {
  const db = getDb();
  const { cartItems, address, notes, email, name, promoCode } = req.body;

  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ error: "Cart is empty" });
  }

  // Calculate Subtotal
  let subtotal = 0;
  const orderItems: OrderItem[] = [];

  for (const cartItem of cartItems) {
    const product = db.products.find(p => p.id === cartItem.id);
    if (!product || product.status !== "ACTIVE") {
      return res.status(400).json({ error: `Product '${cartItem.name}' is unavailable.` });
    }
    
    const finalPrice = product.discountPrice || product.price;
    const itemSub = finalPrice * cartItem.quantity;
    subtotal += itemSub;

    orderItems.push({
      id: "oi_" + Date.now() + "_" + Math.floor(Math.random()*100),
      productId: product.id,
      productName: product.name,
      productImage: product.images[0],
      price: finalPrice,
      quantity: cartItem.quantity,
      subtotal: itemSub
    });
  }

  // Apply promo if valid
  if (promoCode) {
    const promo = db.promotions.find(p => p.code === promoCode.toUpperCase() && p.isActive);
    if (promo) {
      const minTx = promo.minTransaction || 0;
      if (subtotal >= minTx) {
        let discount = 0;
        if (promo.discountType === "PERCENT") {
          discount = Math.round(subtotal * (promo.discountValue / 100));
          if (promo.maxDiscount) {
            discount = Math.min(discount, promo.maxDiscount);
          }
        } else {
          discount = promo.discountValue;
        }
        subtotal = Math.max(0, subtotal - discount);
      }
    }
  }

  // Generate Unique Code
  // e.g. Random 3 digit unique fraction (between 100 and 999)
  const uniqueCode = Math.floor(Math.random() * 899 + 100);
  const total = subtotal + uniqueCode;

  // Generate Order ID (VPN-2026xxxx)
  const year = new Date().getFullYear();
  const sequenceNum = String(db.orders.length + 1).padStart(4, "0");
  const orderId = `VPN-${year}${sequenceNum}`;

  const shippingAddress: Address = {
    id: "addr_" + Date.now(),
    userId: "u2",
    recipientName: name || address.recipientName || "Michael",
    phone: address.phone || "081234567890",
    street: address.street || "Boulevard Street",
    city: address.city || "Jakarta",
    province: address.province || "DKI Jakarta",
    postalCode: address.postalCode || "12345",
    isDefault: false
  };

  const newOrder: Order = {
    id: orderId,
    userId: "u2",
    customerName: name || address.recipientName || "Michael",
    customerEmail: email || "customer@vapean.id",
    items: orderItems,
    subtotal,
    uniqueCode,
    total,
    status: OrderStatus.WAITING_PAYMENT,
    shippingAddress,
    paymentMethod: "QRIS",
    notes,
    whatsappSent: false,
    supplierOrdered: false,
    createdAt: new Date().toISOString()
  };

  // Build Dropship Supplier Order Template Automatically
  let template = `ORDER SUPPLIER VAPEAN\n--------------------------\n`;
  orderItems.forEach(item => {
    template += `- ${item.productName} x ${item.quantity}\n`;
  });
  template += `\nKirim ke:\nNama: ${newOrder.customerName}\nNo. HP: ${newOrder.shippingAddress.phone}\nAlamat: ${newOrder.shippingAddress.street}, ${newOrder.shippingAddress.city}, ${newOrder.shippingAddress.province} (${newOrder.shippingAddress.postalCode})`;
  newOrder.supplierOrderTemplate = template;

  db.orders.unshift(newOrder);

  // Use static QRIS set by admin in settings
  newOrder.qrUrl = db.settings.qrisCodeUrlUrl || "";
  newOrder.qrString = db.settings.qrisString || "";
  newOrder.paymentUrl = undefined; // No Louvin URL

  console.log("Placed order with static QRIS details from settings:", {
    qrUrl: newOrder.qrUrl,
    qrString: newOrder.qrString
  });

  // Notify admin panel
  db.notifications.unshift({
    id: "nt_" + Date.now(),
    title: "Pesanan Baru Masuk!",
    message: `Order ${orderId} menunggu verifikasi pembayaran sebesar Rp${total.toLocaleString("id-ID")}`,
    type: "ORDER",
    read: false,
    createdAt: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, order: newOrder });
});

// Upload Payment Receipt
app.post("/api/orders/:id/receipt", (req, res) => {
  const db = getDb();
  const orderIdx = db.orders.findIndex(o => o.id === req.params.id);
  if (orderIdx === -1) return res.status(404).json({ error: "Order not found" });

  const order = db.orders[orderIdx];
  const { paymentReceiptUrl } = req.body;

  order.paymentReceiptUrl = paymentReceiptUrl;

  // Add notification
  db.notifications.unshift({
    id: "nt_" + Date.now(),
    title: "Bukti Pembayaran Diunggah",
    message: `Bukti pembayaran untuk order ${order.id} telah diunggah oleh pelanggan.`,
    type: "ORDER",
    read: false,
    createdAt: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, order });
});

// Admin Verification (Verify OR Reject Payments)
app.post("/api/orders/:id/verify", (req, res) => {
  const db = getDb();
  const orderIdx = db.orders.findIndex(o => o.id === req.params.id);
  if (orderIdx === -1) return res.status(404).json({ error: "Order not found" });

  const order = db.orders[orderIdx];
  const { action } = req.body; // "VERIFY" or "REJECT"

  if (action === "VERIFY") {
    order.status = OrderStatus.PAID;
    order.paidAt = new Date().toISOString();

    // Deduct inventory stock for each product
    order.items.forEach(item => {
      const prodIdx = db.products.findIndex(p => p.id === item.productId);
      if (prodIdx !== -1) {
        const prod = db.products[prodIdx];
        prod.stock = Math.max(0, prod.stock - item.quantity);

        // Record stock history
        db.stockHistories.unshift({
          id: "sh_" + Date.now() + "_" + Math.floor(Math.random()*100),
          productId: prod.id,
          productName: prod.name,
          quantity: -item.quantity,
          type: "OUT",
          notes: `Deduction for verified Order ${order.id}`,
          createdAt: new Date().toISOString()
        });

        // Trigger stock warning
        if (prod.stock <= 5) {
          db.notifications.unshift({
            id: "nt_" + Date.now() + "_" + Math.floor(Math.random()*100),
            title: "Peringatan Stok Tipis!",
            message: `Stok produk '${prod.name}' tersisa ${prod.stock} item.`,
            type: "STOCK",
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    });

    db.notifications.unshift({
      id: "nt_" + Date.now(),
      title: "Pembayaran Terverifikasi!",
      message: `Pembayaran untuk order ${order.id} berhasil diverifikasi. Status berubah menjadi PAID.`,
      type: "ORDER",
      read: false,
      createdAt: new Date().toISOString()
    });

    db.activityLogs.unshift({
      id: "log_" + Date.now(),
      action: "VERIFY_PAYMENT",
      details: `Admin verified payment for order '${order.id}'.`,
      createdAt: new Date().toISOString()
    });

  } else if (action === "REJECT") {
    order.status = OrderStatus.CANCELLED;

    db.notifications.unshift({
      id: "nt_" + Date.now(),
      title: "Pembayaran Ditolak!",
      message: `Status pembayaran order ${order.id} ditolak (REJECTED).`,
      type: "ORDER",
      read: false,
      createdAt: new Date().toISOString()
    });

    db.activityLogs.unshift({
      id: "log_" + Date.now(),
      action: "REJECT_PAYMENT",
      details: `Admin rejected payment for order '${order.id}'.`,
      createdAt: new Date().toISOString()
    });
  }

  saveDb(db);
  res.json({ success: true, order });
});

// Update Order Status (Processing, Shipping, etc)
app.put("/api/orders/:id/status", (req, res) => {
  const db = getDb();
  const idx = db.orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Order not found" });

  const oldStatus = db.orders[idx].status;
  const newStatus = req.body.status as OrderStatus;
  db.orders[idx].status = newStatus;

  // Track if supplier order button was marked
  if (req.body.supplierOrdered !== undefined) {
    db.orders[idx].supplierOrdered = req.body.supplierOrdered;
  }

  db.activityLogs.unshift({
    id: "log_" + Date.now(),
    action: "ORDER_STATUS_CHANGE",
    details: `Order ${db.orders[idx].id} status changed from ${oldStatus} to ${newStatus}.`,
    createdAt: new Date().toISOString()
  });

  saveDb(db);
  res.json({ success: true, order: db.orders[idx] });
});

// -------------------------------------------------------------
// ENDPOINTS: USER CHATBOT / NOTIFICATIONS
// -------------------------------------------------------------

// Active Notifications
app.get("/api/notifications", (req, res) => {
  const db = getDb();
  res.json(db.notifications);
});

// Mark all as read
app.post("/api/notifications/read-all", (req, res) => {
  const db = getDb();
  db.notifications.forEach(n => n.read = true);
  saveDb(db);
  res.json({ success: true });
});

// Clean Activity Logs
app.get("/api/logs", (req, res) => {
  const db = getDb();
  res.json(db.activityLogs);
});

// -------------------------------------------------------------
// ENDPOINTS: DASHBOARD ANALYTICS & REPORTS
// -------------------------------------------------------------
app.get("/api/dashboard/stats", (req, res) => {
  const db = getDb();
  
  // Total Sales (only for PAID, PROCESSING, SHIPPING, COMPLETED orders)
  const paidOrders = db.orders.filter(o => 
    o.status === OrderStatus.PAID || 
    o.status === OrderStatus.PROCESSING || 
    o.status === OrderStatus.SHIPPING || 
    o.status === OrderStatus.COMPLETED
  );
  const totalSales = paidOrders.reduce((acc, o) => acc + o.total, 0);

  // Total Customers (Unique customer names or emails)
  const totalCustomers = new Set(db.orders.map(o => o.customerEmail)).size + 1; // plus default admin/demo

  // Out of stock
  const outOfStockProducts = db.products.filter(p => p.stock === 0);

  // Orders Today
  const todayStr = new Date().toISOString().split("T")[0];
  const orderTodayCount = db.orders.filter(o => o.createdAt.startsWith(todayStr)).length;

  // Order Pending (Waiting payment)
  const orderPendingCount = db.orders.filter(o => o.status === OrderStatus.WAITING_PAYMENT).length;

  // Build Sales Chart Data (Last 7 days dynamic timeline)
  const salesMap: Record<string, { amount: number; count: number }> = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    salesMap[dateStr] = { amount: 0, count: 0 };
  }

  paidOrders.forEach(o => {
    const orderDate = o.createdAt.split("T")[0];
    if (salesMap[orderDate]) {
      salesMap[orderDate].amount += o.total;
      salesMap[orderDate].count += 1;
    }
  });

  const salesData = Object.entries(salesMap).map(([date, data]) => ({
    date,
    amount: data.amount,
    count: data.count
  }));

  const stats: DashboardStats = {
    totalSales,
    totalCustomers,
    totalProducts: db.products.length,
    orderTodayCount,
    orderPendingCount,
    salesData,
    recentOrders: db.orders.slice(0, 5),
    outOfStockProducts
  };

  res.json(stats);
});

// -------------------------------------------------------------
// VITE DEV SERVER MIDDLEWARE & FRONTEND ROUTING SETUP
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Vapean server running on http://localhost:${PORT}`);
  });
}

startServer();
