/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Mail, CheckCircle2 } from "lucide-react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <section id="newsletter-section" className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto my-12">
      <div className="bento-card bg-white p-8 sm:p-12 text-center relative overflow-hidden">
        {/* Decorative subtle neon gradient */}
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#CCFF00]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#CCFF00]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-2xl mx-auto relative z-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1A1A] uppercase">
            Dapatkan Penawaran Eksklusif Vapean<span className="text-[#CCFF00] font-black">.</span>
          </h2>
          <p className="text-slate-500 text-sm mt-2 max-w-lg mx-auto leading-relaxed">
            Berlangganan newsletter Vapean untuk mendapatkan info restock pod mod premium, voucher flash-sale mingguan, dan tips vaping aman gratis.
          </p>

          {subscribed ? (
            <div className="mt-8 p-6 bg-[#F5F5F7] border border-black/5 rounded-[24px] max-w-md mx-auto flex flex-col items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-[#1A1A1A]" />
              <h3 className="font-extrabold text-sm text-[#1A1A1A]">Terima Kasih, Pendaftaran Berhasil!</h3>
              <p className="text-[11px] text-slate-500">Kode diskon eksklusif 15% telah dikirimkan ke email Anda.</p>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <div className="relative flex-1">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Masukkan email Anda"
                  className="w-full bg-[#F5F5F7] border border-black/5 rounded-xl py-3 pl-10 pr-4 text-xs font-semibold text-[#1A1A1A] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#CCFF00] transition-all"
                />
              </div>
              <button
                type="submit"
                className="bg-[#1A1A1A] hover:bg-[#CCFF00] hover:text-[#1A1A1A] text-white text-xs font-bold px-6 py-3 rounded-xl transition-all cursor-pointer"
              >
                Langganan Sekarang
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
