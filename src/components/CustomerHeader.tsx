/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ShoppingBag, Settings2, User, HelpCircle, Menu, X, Check, Flame } from "lucide-react";
import React, { useState } from "react";
import { useVapeStore } from "../store/useVapeStore";

interface CustomerHeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setShowCart: (show: boolean) => void;
}

export default function CustomerHeader({ activeTab, setActiveTab, setShowCart }: CustomerHeaderProps) {
  const { cart, currentDomain, setDomain, currentUser, notifications } = useVapeStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const navLinks = [
    { label: "Shop", id: "shop" },
    { label: "Brands", id: "brand" },
    { label: "Promo & Vouchers", id: "promo" },
    { label: "Contact Us", id: "contact" }
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const hasUnreadAlerts = notifications.some(n => !n.read);

  return (
    <header id="customer-header" className="sticky top-0 z-40 glass border-b border-black/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <div className="flex items-center gap-8">
            <button 
              onClick={() => handleNavClick("home")} 
              className="flex items-center gap-1.5 focus:outline-none cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-[#1A1A1A] flex items-center justify-center text-white font-extrabold text-base border border-white/10">
                V
              </div>
              <span className="text-2xl font-extrabold tracking-tighter text-[#1A1A1A]">
                VAPEAN<span className="text-[#CCFF00] font-black">.</span>
              </span>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex gap-6">
              <button
                id="nav-home"
                onClick={() => handleNavClick("home")}
                className={`text-sm font-semibold tracking-tight transition-all cursor-pointer ${
                  activeTab === "home"
                    ? "text-[#1A1A1A] font-extrabold border-b-2 border-[#1A1A1A] pb-1 pt-1 mt-1"
                    : "text-slate-500 hover:text-[#1A1A1A] pb-1 pt-1 mt-1"
                }`}
              >
                Home
              </button>
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  id={`nav-${link.id}`}
                  onClick={() => handleNavClick(link.id)}
                  className={`text-sm font-semibold tracking-tight transition-all cursor-pointer ${
                    activeTab === link.id
                      ? "text-[#1A1A1A] font-extrabold border-b-2 border-[#1A1A1A] pb-1 pt-1 mt-1"
                      : "text-slate-500 hover:text-[#1A1A1A] pb-1 pt-1 mt-1"
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Action Right Buttons */}
          <div className="flex items-center gap-3">
            {/* Cart Button */}
            <button
              id="cart-trigger"
              onClick={() => setShowCart(true)}
              className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-black/5 rounded-full transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#1A1A1A] text-[#CCFF00] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-white">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Profile Info */}
            <div className="hidden sm:flex items-center gap-2 border-l border-black/5 pl-3">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-755 text-xs font-semibold border border-slate-200">
                <User className="w-4 h-4 text-slate-500" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-slate-800 leading-none">
                  {currentUser?.name || "Guest"}
                </span>
                <span className="text-[10px] text-slate-400">
                  {currentUser?.role === "ADMIN" ? "Administrator" : "Customer"}
                </span>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 md:hidden text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white py-4 px-6 space-y-3">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`block w-full text-left py-2 px-3 text-sm font-medium rounded-lg ${
                activeTab === link.id
                  ? "bg-slate-100 text-slate-900 font-bold"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
            <div className="flex items-center gap-3 py-2 px-3">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-semibold">
                M
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-800">{currentUser?.name || "Guest"}</span>
                <span className="text-[10px] text-slate-400">{currentUser?.role || "CUSTOMER"}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
