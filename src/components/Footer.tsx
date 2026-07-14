/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Instagram, Facebook, ShieldCheck, Mail, MapPin, Clock, MessageSquare } from "lucide-react";
import { useVapeStore } from "../store/useVapeStore";

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

export default function Footer({ setActiveTab }: FooterProps) {
  const { settings } = useVapeStore();

  const brandName = settings?.websiteName || "Vapean Vape Store";
  const address = settings?.address || "Jl. Boulevard Raya Blok VA No. 10, Jakarta Utara";
  const wa = settings?.whatsappNumber || "6281234567890";
  const hours = settings?.operationalHours || "Setiap Hari, 10:00 - 22:00 WIB";
  const email = settings?.email || "support@vapean.id";

  const linkClass = "text-slate-400 hover:text-[#CCFF00] transition-colors text-xs font-semibold block text-left cursor-pointer";

  return (
    <footer id="customer-footer" className="bg-[#1A1A1A] text-white border-t border-black/10 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Brand Column */}
        <div className="space-y-4 text-left">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-[#CCFF00] flex items-center justify-center text-[#1A1A1A] font-black text-xs">
              V
            </div>
            <span className="font-extrabold text-lg tracking-tighter uppercase">VAPEAN<span className="text-[#CCFF00] font-black">.</span></span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Distributor tangan pertama device pod & mod premium, liquid berkualitas, dan coils parts bergaransi resmi di Indonesia. Menggunakan sistem dropship terintegrasi langsung ke supplier.
          </p>
          <div className="flex gap-3">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="p-2 bg-black/20 hover:bg-[#CCFF00] hover:text-[#1A1A1A] rounded-lg transition-all">
              <Instagram className="w-4 h-4" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="p-2 bg-black/20 hover:bg-[#CCFF00] hover:text-[#1A1A1A] rounded-lg transition-all">
              <Facebook className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="text-left space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-300">Akses Cepat</h3>
          <div className="space-y-2">
            <button onClick={() => setActiveTab("home")} className={linkClass}>Beranda</button>
            <button onClick={() => setActiveTab("shop")} className={linkClass}>Katalog Belanja</button>
            <button onClick={() => setActiveTab("brand")} className={linkClass}>Daftar Brand Resmi</button>
            <button onClick={() => setActiveTab("promo")} className={linkClass}>Voucher Promo</button>
            <button onClick={() => setActiveTab("contact")} className={linkClass}>Hubungi Kami</button>
          </div>
        </div>

        {/* Core Contact Info */}
        <div className="text-left space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-300">Hubungi Toko</h3>
          <div className="space-y-2.5 text-xs text-slate-400">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#CCFF00] flex-shrink-0 mt-0.5" />
              <span>{address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#CCFF00]" />
              <span>{email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#CCFF00]" />
              <span>{hours}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 text-[#CCFF00]" />
              <span>+{wa} (Fast Response)</span>
            </div>
          </div>
        </div>

        {/* Security & Verification badges */}
        <div className="text-left space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-300">Metode Verifikasi</h3>
          <div className="p-4 bg-black/25 rounded-2xl border border-white/5 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#CCFF00]" />
              <span className="text-xs font-bold text-slate-200">100% Secure QRIS</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal">
              Kami memproses pembayaran secara langsung via QRIS Statis Merchant, kemudian diverifikasi otomatis via konfirmasi WhatsApp untuk efisiensi transaksi dropship Anda.
            </p>
          </div>
        </div>

      </div>

      {/* Copy footprint line */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-white/5 text-center text-xs text-slate-500">
        <p>&copy; 2026 Vapean Indonesia (vapean.id). Hak Cipta Dilindungi Undang-Undang.</p>
        <p className="mt-1 text-[10px] text-slate-600">Disclaimer: Hanya untuk usia 21 tahun ke atas. Vaping mengandung zat adiktif nikotin.</p>
      </div>
    </footer>
  );
}
