/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Zap, Flame, Award, ShieldCheck, Cpu, Star, Layers, Activity } from "lucide-react";

interface BrandItem {
  name: string;
  sub: string;
  icon: React.ReactNode;
}

export default function BrandMarquee() {
  const brands: BrandItem[] = [
    { name: "Vaporesso", sub: "Corex Flavor", icon: <Cpu className="w-5 h-5 text-neutral-800 group-hover:text-emerald-500 transition-colors" /> },
    { name: "Oxva", sub: "Xlim Pods", icon: <Zap className="w-5 h-5 text-neutral-800 group-hover:text-emerald-500 transition-colors" /> },
    { name: "Voopoo", sub: "Gene Chip", icon: <Flame className="w-5 h-5 text-neutral-800 group-hover:text-emerald-500 transition-colors" /> },
    { name: "Geekvape", sub: "Tri-Proof Tech", icon: <ShieldCheck className="w-5 h-5 text-neutral-800 group-hover:text-emerald-500 transition-colors" /> },
    { name: "Smok", sub: "Cloud Mod King", icon: <Award className="w-5 h-5 text-neutral-800 group-hover:text-emerald-500 transition-colors" /> },
    { name: "Uwell", sub: "Flavor Expert", icon: <Star className="w-5 h-5 text-neutral-800 group-hover:text-emerald-500 transition-colors" /> },
    { name: "Aspire", sub: "Safe Innovator", icon: <Layers className="w-5 h-5 text-neutral-800 group-hover:text-emerald-500 transition-colors" /> },
    { name: "Lost Vape", sub: "DNA Premium", icon: <Activity className="w-5 h-5 text-neutral-800 group-hover:text-emerald-500 transition-colors" /> },
    { name: "Dotmod", sub: "Luxury Boutique", icon: <Star className="w-5 h-5 text-neutral-800 group-hover:text-emerald-500 transition-colors" /> },
    { name: "Freemax", sub: "Mesh Coils", icon: <Zap className="w-5 h-5 text-neutral-800 group-hover:text-emerald-500 transition-colors" /> },
  ];

  // Duplicate to allow infinite scrolling
  const marqueeItems = [...brands, ...brands, ...brands];

  return (
    <section id="brand-marquee-section" className="py-12 bg-white border-y border-slate-100 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 mb-6 text-center">
        <h3 className="text-xs uppercase font-bold tracking-widest text-slate-400">
          Authorized Partner
        </h3>
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 mt-1">
          Trusted Vape Brands
        </h2>
      </div>

      {/* Left and Right Fade Gradients */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-24 h-2/3 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-24 h-2/3 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

      {/* Marquee Container */}
      <div className="flex overflow-hidden relative py-4">
        <div className="animate-marquee flex gap-8 items-center">
          {marqueeItems.map((brand, idx) => (
            <div
              key={idx}
              id={`marquee-brand-${idx}`}
              className="group flex items-center gap-3 px-6 py-3 bg-slate-50 border border-slate-100/80 rounded-xl hover:bg-neutral-900 hover:border-neutral-900 transition-all duration-300 transform hover:scale-105 cursor-pointer opacity-75 hover:opacity-100 min-w-[200px]"
            >
              <div className="p-2 bg-white rounded-lg shadow-sm group-hover:bg-neutral-800 transition-colors">
                {brand.icon}
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-slate-800 text-sm group-hover:text-white transition-colors">
                  {brand.name}
                </span>
                <span className="text-[10px] text-slate-400 group-hover:text-slate-300 transition-colors">
                  {brand.sub}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
