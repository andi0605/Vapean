/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  LayoutDashboard, CreditCard, ShoppingCart, Package, Tag, Layers, 
  Settings, LogOut, CheckSquare, MessageSquare, AlertCircle 
} from "lucide-react";
import React from "react";
import { useVapeStore } from "../store/useVapeStore";

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function AdminSidebar({ activeTab, setActiveTab }: AdminSidebarProps) {
  const { setDomain, notifications } = useVapeStore();

  const unreadAlerts = notifications.filter(n => !n.read);
  const orderAlerts = unreadAlerts.filter(n => n.type === "ORDER").length;
  const stockAlerts = unreadAlerts.filter(n => n.type === "STOCK").length;
  const reviewAlerts = unreadAlerts.filter(n => n.type === "REVIEW").length;

  const menuItems = [
    { id: "dashboard", label: "Dashboard Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "verification", label: "Verifikasi Pembayaran", icon: <CreditCard className="w-4 h-4" />, badge: orderAlerts },
    { id: "orders", label: "Daftar Order & Dropship", icon: <ShoppingCart className="w-4 h-4" /> },
    { id: "products", label: "Product Management", icon: <Package className="w-4 h-4" />, badge: stockAlerts },
    { id: "brands", label: "Brand Management", icon: <Tag className="w-4 h-4" /> },
    { id: "categories", label: "Category Management", icon: <Layers className="w-4 h-4" /> },
    { id: "promos", label: "Promo & Vouchers", icon: <CheckSquare className="w-4 h-4" /> },
    { id: "reviews", label: "Customer Reviews", icon: <MessageSquare className="w-4 h-4" />, badge: reviewAlerts },
    { id: "qris", label: "QRIS Static & AI Check", icon: <CreditCard className="w-4 h-4" /> },
    { id: "settings", label: "Store Settings", icon: <Settings className="w-4 h-4" /> }
  ];

  return (
    <aside id="admin-sidebar" className="w-64 bg-[#1A1A1A] text-white min-h-screen flex flex-col justify-between border-r border-black/15">
      <div className="flex flex-col">
        {/* Header Logo */}
        <div className="h-16 flex items-center px-6 border-b border-black/15 bg-black/10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#CCFF00] flex items-center justify-center text-[#1A1A1A] font-black text-sm">
              V
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-sm leading-none tracking-tight">Vapean Admin</span>
              <span className="text-[9px] text-[#CCFF00] font-bold tracking-widest">ADMIN.VAPEAN.ID</span>
            </div>
          </div>
        </div>
 
        {/* Navigation Items */}
        <nav className="p-4 space-y-1 flex-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              id={`admin-menu-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeTab === item.id
                  ? "bg-[#CCFF00] text-[#1A1A1A] shadow-md shadow-[#CCFF00]/10"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </div>
              {item.badge && item.badge > 0 ? (
                <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${
                  activeTab === item.id ? "bg-[#1A1A1A] text-[#CCFF00]" : "bg-[#CCFF00] text-[#1A1A1A]"
                }`}>
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>
      </div>
 
      {/* Footer Return To customer Website */}
      <div className="p-4 border-t border-black/15 bg-black/10">
        <button
          id="exit-admin-btn"
          onClick={() => setDomain("customer")}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg bg-[#252525] hover:bg-black text-slate-200 border border-white/5 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-slate-400" />
          Keluar ke Customer Shop
        </button>
        <div className="mt-3 text-center">
          <span className="text-[10px] text-slate-500 tracking-wide">Vapean.id v2026.1 • Production</span>
        </div>
      </div>
    </aside>
  );
}
