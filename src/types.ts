/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  ADMIN = "ADMIN",
  CUSTOMER = "CUSTOMER"
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface Address {
  id: string;
  userId: string;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
  isDefault: boolean;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  description?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  slug: string;
  brandId: string;
  brandName?: string; // Denormalized for convenience
  categoryId: string;
  categoryName?: string; // Denormalized for convenience
  costPrice: number; // Harga Modal
  price: number; // Harga Jual
  discountPrice?: number; // Harga setelah diskon (jika ada)
  discountPercent?: number; // Persentase diskon
  description: string;
  images: string[]; // List of URLs
  stock: number;
  featured: boolean;
  status: "ACTIVE" | "INACTIVE";
  specifications?: Record<string, string>; // e.g. { "Battery": "1000mAh", "Capacity": "2ml" }
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface StockHistory {
  id: string;
  productId: string;
  productName?: string;
  quantity: number; // Positive for addition, negative for deduction
  type: "IN" | "OUT" | "ADJUSTMENT";
  notes?: string;
  createdAt: string;
}

export enum OrderStatus {
  WAITING_PAYMENT = "WAITING_PAYMENT",
  PAID = "PAID",
  PROCESSING = "PROCESSING",
  SHIPPING = "SHIPPING",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED"
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string; // e.g. VPN-20260001
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  uniqueCode: number; // e.g. 237 (Unique Payment Code)
  total: number; // subtotal + uniqueCode
  status: OrderStatus;
  shippingAddress: Address;
  paymentMethod: "QRIS";
  notes?: string;
  whatsappSent: boolean;
  supplierOrdered: boolean; // For Dropship System
  supplierOrderTemplate?: string;
  createdAt: string;
  paidAt?: string;
  paymentUrl?: string;
  qrUrl?: string;
  qrString?: string;
  paymentReceiptUrl?: string;
}

export interface Review {
  id: string;
  productId: string;
  productName?: string;
  customerName: string;
  rating: number;
  comment: string;
  status: "PENDING" | "APPROVED";
  createdAt: string;
}

export interface Setting {
  id: string;
  websiteName: string;
  logoUrl?: string;
  whatsappNumber: string; // Used for QRIS payment WhatsApp redirect
  address: string;
  instagramUrl?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  email: string;
  operationalHours: string;
  openHour?: number;
  closeHour?: number;
  qrisCodeUrlUrl?: string; // QRIS image url
  qrisString?: string; // Static QRIS payload string
  qrisMerchantName?: string; // Extracted verified merchant name
  createdAt: string;
}

export interface Promotion {
  id: string;
  code: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minTransaction?: number;
  maxDiscount?: number;
  isActive: boolean;
  description: string;
  expiryDate: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  linkUrl?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "ORDER" | "STOCK" | "SYSTEM" | "REVIEW";
  read: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId?: string;
  userName?: string;
  action: string;
  details?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalSales: number;
  totalCustomers: number;
  totalProducts: number;
  orderTodayCount: number;
  orderPendingCount: number;
  salesData: { date: string; amount: number; count: number }[];
  recentOrders: Order[];
  outOfStockProducts: Product[];
}
