/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from "zustand";
import { 
  Product, Brand, Category, Order, Review, Setting, Promotion, 
  Banner, Notification, DashboardStats, User, UserRole 
} from "../types";

export interface CartItem {
  id: string;
  name: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
}

interface VapeState {
  // Domain Simulation
  currentDomain: "customer" | "admin";
  
  // Auth state
  currentUser: User | null;
  
  // Backend entities
  products: Product[];
  brands: Brand[];
  categories: Category[];
  banners: Banner[];
  promotions: Promotion[];
  settings: Setting | null;
  orders: Order[];
  notifications: Notification[];
  stats: DashboardStats | null;
  reviews: Review[];
  adminUsers: { username: string; password?: string }[];
  
  // Cart state
  cart: CartItem[];
  appliedPromo: Promotion | null;
  
  // Active filters
  filters: {
    search: string;
    category: string;
    brand: string;
    minPrice: number;
    maxPrice: number;
    sort: string;
  };

  // Loading States
  loading: boolean;
  error: string | null;

  // Actions
  setDomain: (domain: "customer" | "admin") => void;
  setCurrentUser: (user: User | null) => void;
  fetchInitialData: () => Promise<void>;
  fetchAdminUsers: () => Promise<void>;
  createAdminUser: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  deleteAdminUser: (username: string) => Promise<{ success: boolean; error?: string }>;
  fetchProducts: () => Promise<void>;
  fetchOrders: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchReviews: () => Promise<void>;
  
  // Product Operations
  createProduct: (prod: Partial<Product>) => Promise<boolean>;
  updateProduct: (id: string, prod: Partial<Product>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  adjustStock: (productId: string, quantity: number, type: "IN"|"OUT"|"ADJUSTMENT", notes?: string) => Promise<boolean>;
  
  // Brand & Category Operations
  createBrand: (name: string, description?: string, logoUrl?: string) => Promise<boolean>;
  deleteBrand: (id: string) => Promise<boolean>;
  createCategory: (name: string, description?: string) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;

  // Promo operations
  createPromo: (promo: Partial<Promotion>) => Promise<boolean>;
  deletePromo: (id: string) => Promise<boolean>;
  
  // Banner Operations
  createBanner: (banner: Partial<Banner>) => Promise<boolean>;
  deleteBanner: (id: string) => Promise<boolean>;

  // Filter Actions
  setFilter: (key: string, value: any) => void;
  resetFilters: () => void;
  
  // Cart Actions
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  applyPromoCode: (code: string) => Promise<boolean>;
  removePromo: () => void;
  clearCart: () => void;
  
  // Checkout & Payment
  checkout: (name: string, email: string, address: any, notes?: string) => Promise<Order | null>;
  verifyPayment: (orderId: string, action: "VERIFY" | "REJECT") => Promise<boolean>;
  updateOrderStatus: (orderId: string, status: string, supplierOrdered?: boolean) => Promise<boolean>;
  uploadPaymentReceipt: (orderId: string, paymentReceiptUrl: string) => Promise<boolean>;

  // Settings
  updateSettings: (settings: Partial<Setting>) => Promise<{ success: boolean; message?: string }>;
  
  // Review actions
  submitReview: (productId: string, name: string, rating: number, comment: string) => Promise<boolean>;
  approveReview: (id: string) => Promise<boolean>;
  deleteReview: (id: string) => Promise<boolean>;
  
  // Utility
  markNotificationsRead: () => Promise<void>;
}

export const useVapeStore = create<VapeState>((set, get) => ({
  currentDomain: "customer",
  currentUser: { id: "u2", name: "Michael", email: "michael@gmail.com", role: UserRole.CUSTOMER, createdAt: new Date().toISOString() }, // Default logged in as Michael
  
  products: [],
  brands: [],
  categories: [],
  banners: [],
  promotions: [],
  settings: null,
  orders: [],
  notifications: [],
  stats: null,
  reviews: [],
  adminUsers: [],
  
  cart: [],
  appliedPromo: null,
  
  filters: {
    search: "",
    category: "",
    brand: "",
    minPrice: 0,
    maxPrice: 0,
    sort: "newest"
  },
  
  loading: false,
  error: null,
  
  setDomain: (domain) => {
    set({ currentDomain: domain });
    // Switch default user based on domain for high fidelity demo experience!
    if (domain === "admin") {
      set({ currentUser: { id: "u1", name: "Admin Vapean", email: "admin@vapean.id", role: UserRole.ADMIN, createdAt: new Date().toISOString() } });
    } else {
      set({ currentUser: { id: "u2", name: "Michael", email: "michael@gmail.com", role: UserRole.CUSTOMER, createdAt: new Date().toISOString() } });
    }
  },
  
  setCurrentUser: (user) => set({ currentUser: user }),
  
  fetchInitialData: async () => {
    set({ loading: true, error: null });
    try {
      const [pRes, bRes, cRes, sRes, banRes, prRes, admRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/brands"),
        fetch("/api/categories"),
        fetch("/api/settings"),
        fetch("/api/banners"),
        fetch("/api/promotions"),
        fetch("/api/admin-users").catch(() => null)
      ]);
      
      const products = await pRes.json();
      const brands = await bRes.json();
      const categories = await cRes.json();
      const settings = await sRes.json();
      const banners = await banRes.json();
      const promotions = await prRes.json();
      const adminUsers = admRes ? await admRes.json() : [];
      
      set({ products, brands, categories, settings, banners, promotions, adminUsers, loading: false });
    } catch (err: any) {
      set({ error: err.message || "Failed to fetch setup data", loading: false });
    }
  },
  
  fetchProducts: async () => {
    const { search, category, brand, minPrice, maxPrice, sort } = get().filters;
    let query = `?sort=${sort}`;
    if (search) query += `&search=${encodeURIComponent(search)}`;
    if (category) query += `&category=${encodeURIComponent(category)}`;
    if (brand) query += `&brand=${encodeURIComponent(brand)}`;
    if (minPrice > 0) query += `&minPrice=${minPrice}`;
    if (maxPrice > 0) query += `&maxPrice=${maxPrice}`;
    
    try {
      const res = await fetch(`/api/products${query}`);
      const products = await res.json();
      set({ products });
    } catch (err) {
      console.error("Failed to filter products", err);
    }
  },
  
  fetchOrders: async () => {
    try {
      const res = await fetch("/api/orders");
      const orders = await res.json();
      set({ orders });
    } catch (err) {
      console.error("Failed to fetch orders", err);
    }
  },
  
  fetchNotifications: async () => {
    try {
      const res = await fetch("/api/notifications");
      const notifications = await res.json();
      set({ notifications });
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  },
  
  fetchStats: async () => {
    try {
      const res = await fetch("/api/dashboard/stats");
      const stats = await res.json();
      set({ stats });
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  },

  fetchReviews: async () => {
    try {
      const res = await fetch("/api/reviews");
      const reviews = await res.json();
      set({ reviews });
    } catch (err) {
      console.error("Failed to fetch reviews", err);
    }
  },
  
  createProduct: async (prod) => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prod)
      });
      if (res.ok) {
        await get().fetchInitialData();
        await get().fetchStats();
        return true;
      }
    } catch (err) {
      console.error("Failed to create product", err);
    }
    return false;
  },
  
  updateProduct: async (id, prod) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prod)
      });
      if (res.ok) {
        await get().fetchInitialData();
        await get().fetchStats();
        return true;
      }
    } catch (err) {
      console.error("Failed to update product", err);
    }
    return false;
  },
  
  deleteProduct: async (id) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        await get().fetchInitialData();
        await get().fetchStats();
        return true;
      }
    } catch (err) {
      console.error("Failed to delete product", err);
    }
    return false;
  },
  
  adjustStock: async (productId, quantity, type, notes) => {
    try {
      const res = await fetch("/api/stock/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity, type, notes })
      });
      if (res.ok) {
        await get().fetchInitialData();
        await get().fetchStats();
        return true;
      }
    } catch (err) {
      console.error("Failed adjusting stock", err);
    }
    return false;
  },

  createBrand: async (name, description, logoUrl) => {
    try {
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, logoUrl })
      });
      if (res.ok) {
        await get().fetchInitialData();
        return true;
      }
    } catch (err) {
      console.error("Failed creating brand", err);
    }
    return false;
  },

  deleteBrand: async (id) => {
    try {
      const res = await fetch(`/api/brands/${id}`, { method: "DELETE" });
      if (res.ok) {
        await get().fetchInitialData();
        return true;
      }
    } catch (err) {
      console.error("Failed deleting brand", err);
    }
    return false;
  },

  createCategory: async (name, description) => {
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description })
      });
      if (res.ok) {
        await get().fetchInitialData();
        return true;
      }
    } catch (err) {
      console.error("Failed creating category", err);
    }
    return false;
  },

  deleteCategory: async (id) => {
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (res.ok) {
        await get().fetchInitialData();
        return true;
      }
    } catch (err) {
      console.error("Failed deleting category", err);
    }
    return false;
  },

  createPromo: async (promo) => {
    try {
      const res = await fetch("/api/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(promo)
      });
      if (res.ok) {
        await get().fetchInitialData();
        return true;
      }
    } catch (err) {
      console.error("Failed creating promo", err);
    }
    return false;
  },

  deletePromo: async (id) => {
    try {
      const res = await fetch(`/api/promotions/${id}`, { method: "DELETE" });
      if (res.ok) {
        await get().fetchInitialData();
        return true;
      }
    } catch (err) {
      console.error("Failed deleting promo", err);
    }
    return false;
  },

  createBanner: async (banner) => {
    try {
      const res = await fetch("/api/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(banner)
      });
      if (res.ok) {
        await get().fetchInitialData();
        return true;
      }
    } catch (err) {
      console.error("Failed creating banner", err);
    }
    return false;
  },

  deleteBanner: async (id) => {
    try {
      const res = await fetch(`/api/banners/${id}`, { method: "DELETE" });
      if (res.ok) {
        await get().fetchInitialData();
        return true;
      }
    } catch (err) {
      console.error("Failed deleting banner", err);
    }
    return false;
  },

  setFilter: (key, value) => {
    set(state => ({
      filters: { ...state.filters, [key]: value }
    }));
    get().fetchProducts();
  },
  
  resetFilters: () => {
    set({
      filters: {
        search: "",
        category: "",
        brand: "",
        minPrice: 0,
        maxPrice: 0,
        sort: "newest"
      }
    });
    get().fetchProducts();
  },
  
  addToCart: (product, quantity = 1) => {
    const { cart } = get();
    const existing = cart.find(item => item.id === product.id);
    
    const maxStock = product.stock;
    const finalPrice = product.discountPrice || product.price;
    
    if (existing) {
      const newQty = Math.min(existing.quantity + quantity, maxStock);
      set({
        cart: cart.map(item => item.id === product.id ? { ...item, quantity: newQty } : item)
      });
    } else {
      set({
        cart: [...cart, {
          id: product.id,
          name: product.name,
          sku: product.sku,
          image: product.images[0],
          price: finalPrice,
          quantity: Math.min(quantity, maxStock)
        }]
      });
    }
  },
  
  updateCartQty: (productId, qty) => {
    const { cart, products } = get();
    const product = products.find(p => p.id === productId);
    const maxStock = product ? product.stock : 99;
    
    set({
      cart: cart.map(item => item.id === productId ? { ...item, quantity: Math.max(1, Math.min(qty, maxStock)) } : item)
    });
  },
  
  removeFromCart: (productId) => {
    set(state => ({
      cart: state.cart.filter(item => item.id !== productId)
    }));
  },
  
  applyPromoCode: async (code) => {
    const { promotions } = get();
    const cleanCode = code.toUpperCase();
    const found = promotions.find(p => p.code === cleanCode && p.isActive);
    if (found) {
      set({ appliedPromo: found });
      return true;
    }
    return false;
  },
  
  removePromo: () => set({ appliedPromo: null }),
  
  clearCart: () => set({ cart: [], appliedPromo: null }),
  
  checkout: async (name, email, address, notes) => {
    const { cart, appliedPromo } = get();
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartItems: cart,
          address,
          notes,
          email,
          name,
          promoCode: appliedPromo?.code
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        get().clearCart();
        await get().fetchOrders();
        return data.order;
      }
    } catch (err) {
      console.error("Checkout transaction error:", err);
    }
    return null;
  },
  
  verifyPayment: async (orderId, action) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        await get().fetchOrders();
        await get().fetchProducts();
        await get().fetchStats();
        return true;
      }
    } catch (err) {
      console.error("Payment verification failure:", err);
    }
    return false;
  },

  uploadPaymentReceipt: async (orderId, paymentReceiptUrl) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/receipt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentReceiptUrl })
      });
      if (res.ok) {
        await get().fetchOrders();
        return true;
      }
    } catch (err) {
      console.error("Payment receipt upload failure:", err);
    }
    return false;
  },
  
  updateOrderStatus: async (orderId, status, supplierOrdered) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, supplierOrdered })
      });
      if (res.ok) {
        await get().fetchOrders();
        await get().fetchStats();
        return true;
      }
    } catch (err) {
      console.error("Update status error:", err);
    }
    return false;
  },

  updateSettings: async (settings) => {
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        set({ settings: data.settings });
        return { success: true };
      }
      return { success: false, message: data.message || "Gagal memperbarui pengaturan." };
    } catch (err: any) {
      console.error("Update settings error:", err);
      return { success: false, message: err?.message || "Gagal menghubungi server." };
    }
  },
  
  submitReview: async (productId, name, rating, comment) => {
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, name, rating, comment })
      });
      if (res.ok) {
        await get().fetchReviews();
        return true;
      }
    } catch (err) {
      console.error("Submit review error:", err);
    }
    return false;
  },
  
  approveReview: async (id) => {
    try {
      const res = await fetch(`/api/reviews/${id}/approve`, { method: "PUT" });
      if (res.ok) {
        await get().fetchReviews();
        await get().fetchProducts();
        return true;
      }
    } catch (err) {
      console.error("Approve review error:", err);
    }
    return false;
  },
  
  deleteReview: async (id) => {
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
      if (res.ok) {
        await get().fetchReviews();
        await get().fetchProducts();
        return true;
      }
    } catch (err) {
      console.error("Delete review error:", err);
    }
    return false;
  },
  
  markNotificationsRead: async () => {
    try {
      const res = await fetch("/api/notifications/read-all", { method: "POST" });
      if (res.ok) {
        await get().fetchNotifications();
      }
    } catch (err) {
      console.error("Clear alerts failed", err);
    }
  },

  fetchAdminUsers: async () => {
    try {
      const res = await fetch("/api/admin-users");
      if (res.ok) {
        const adminUsers = await res.json();
        set({ adminUsers });
      }
    } catch (err) {
      console.error("Fetch admin users error:", err);
    }
  },

  createAdminUser: async (username, password) => {
    try {
      const res = await fetch("/api/admin-users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok) {
        await get().fetchAdminUsers();
        return { success: true };
      }
      return { success: false, error: data.error || "Gagal membuat user admin" };
    } catch (err) {
      console.error("Create admin user error:", err);
      return { success: false, error: "Terjadi kesalahan koneksi server" };
    }
  },

  deleteAdminUser: async (username) => {
    try {
      const res = await fetch(`/api/admin-users/${encodeURIComponent(username)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok) {
        await get().fetchAdminUsers();
        return { success: true };
      }
      return { success: false, error: data.error || "Gagal menghapus user admin" };
    } catch (err) {
      console.error("Delete admin user error:", err);
      return { success: false, error: "Terjadi kesalahan koneksi server" };
    }
  }
}));
