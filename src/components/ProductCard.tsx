/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Star, ShoppingCart, Info } from "lucide-react";
import { Product } from "../types";
import { useVapeStore } from "../store/useVapeStore";

interface ProductCardProps {
  product: Product;
  onViewDetail: (product: Product) => void;
  key?: string;
}

export default function ProductCard({ product, onViewDetail }: ProductCardProps) {
  const { addToCart } = useVapeStore();

  const isDiscounted = product.discountPercent !== undefined && product.discountPercent > 0;
  const displayPrice = product.discountPrice || product.price;

  const formatRp = (val: number) => {
    return "Rp" + val.toLocaleString("id-ID");
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <div 
      id={`product-card-${product.id}`}
      className="group bento-card flex flex-col justify-between"
    >
      {/* Discount Badge */}
      {isDiscounted && (
        <span className="absolute top-3 left-3 bg-[#1A1A1A] text-[#CCFF00] text-[9px] font-extrabold px-2.5 py-1 rounded-full z-10 uppercase tracking-wide border border-[#CCFF00]/10">
          -{product.discountPercent}% OFF
        </span>
      )}

      {/* Brand Badge */}
      <span className="absolute top-3 right-3 bg-neutral-950 text-white text-[8px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full z-10 border border-white/10">
        {product.brandName}
      </span>

      {/* Product Image Stage */}
      <div 
        onClick={() => onViewDetail(product)}
        className="h-48 w-full bg-[#F5F5F7] relative overflow-hidden cursor-pointer group-hover:opacity-95 transition-opacity"
      >
        <img 
          src={product.images[0] || undefined} 
          alt={product.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-[#1A1A1A] text-white text-[10px] font-black uppercase px-3 py-1 rounded-full">
              HABIS
            </span>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div className="text-left">
          {/* Category */}
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{product.categoryName}</span>
          
          {/* Title */}
          <h3 
            onClick={() => onViewDetail(product)}
            className="text-sm font-bold text-slate-800 tracking-tight mt-1 group-hover:text-[#1A1A1A] transition-colors line-clamp-1 cursor-pointer"
          >
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-1.5">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-3 h-3 ${i < Math.floor(product.rating) ? "fill-amber-400" : "text-slate-200"}`} 
                />
              ))}
            </div>
            <span className="text-[10px] font-semibold text-slate-500 font-mono">({product.reviewCount || 0})</span>
          </div>
        </div>

        {/* Pricing and Action */}
        <div className="mt-4 pt-3 border-t border-slate-50 flex items-end justify-between">
          <div className="text-left">
            {isDiscounted && (
              <span className="text-[10px] text-slate-400 line-through font-medium block">
                {formatRp(product.price)}
              </span>
            )}
            <span className="text-sm font-black text-[#1A1A1A] font-sans">
              {formatRp(displayPrice)}
            </span>
          </div>

          <div className="flex gap-1.5">
            <button
              onClick={() => onViewDetail(product)}
              className="p-2 text-slate-400 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              title="Spesifikasi Produk"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
            <button
              id={`add-to-cart-btn-${product.id}`}
              onClick={() => addToCart(product)}
              disabled={isOutOfStock}
              className={`p-2 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                isOutOfStock 
                  ? "bg-slate-100 text-slate-300 cursor-not-allowed" 
                  : "bg-[#1A1A1A] text-white hover:bg-[#CCFF00] hover:text-[#1A1A1A]"
              }`}
              title={isOutOfStock ? "Stok Habis" : "Masukkan Keranjang"}
            >
              <ShoppingCart className="w-3.5 h-3.5 font-bold" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
