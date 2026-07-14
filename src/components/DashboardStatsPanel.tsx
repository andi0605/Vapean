/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { 
  TrendingUp, Users, ShoppingBag, ShieldAlert, CheckCircle2, 
  XCircle, ArrowUpRight, Activity, Clock, Box 
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useVapeStore } from "../store/useVapeStore";
import { OrderStatus } from "../types";

export default function DashboardStatsPanel() {
  const { stats, fetchStats, products, orders } = useVapeStore();

  useEffect(() => {
    fetchStats();
  }, []);

  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-3">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-emerald-500 rounded-full animate-spin" />
        <span className="text-sm text-slate-500 font-semibold">Mengambil data analitik...</span>
      </div>
    );
  }

  // Format currency
  const formatRp = (val: number) => {
    return "Rp" + val.toLocaleString("id-ID");
  };

  // Safe checks for stats
  const totalSales = stats.totalSales || 0;
  const totalCustomers = stats.totalCustomers || 0;
  const totalProducts = stats.totalProducts || 0;
  const orderTodayCount = stats.orderTodayCount || 0;
  const orderPendingCount = stats.orderPendingCount || 0;
  const salesData = stats.salesData || [];
  const outOfStock = stats.outOfStockProducts || [];

  // Active verified orders
  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-6">
      
      {/* Upper Welcomer Grid */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-6 bento-card gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight uppercase">Overview Dashboard<span className="text-[#CCFF00]">.</span></h1>
          <p className="text-xs text-slate-500 mt-1">Status laporan penjualan toko Vapean, pesanan dropship, dan ketersediaan stok produk.</p>
        </div>
        <div className="flex items-center gap-1.5 bg-[#1A1A1A] px-3.5 py-2 rounded-full text-[10px] font-mono font-bold text-slate-300">
          <Clock className="w-3.5 h-3.5 text-[#CCFF00]" />
          <span>Sync: OK (Tiap Menit)</span>
        </div>
      </div>
 
      {/* Numerical Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Sales */}
        <div className="bg-white p-5 bento-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#CCFF00]/5 rounded-full translate-x-6 -translate-y-6 transition-all group-hover:scale-125" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">Total Omset</span>
            <div className="p-2 bg-[#1A1A1A] rounded-full text-[#CCFF00]">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">{formatRp(totalSales)}</h3>
            <span className="text-[10px] text-slate-500 font-bold mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3 text-[#CCFF00]" />
              +14.8% dibanding bulan lalu
            </span>
          </div>
        </div>
 
        {/* Total Customers */}
        <div className="bg-white p-5 bento-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#CCFF00]/5 rounded-full translate-x-6 -translate-y-6 transition-all group-hover:scale-125" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">Total Pembeli</span>
            <div className="p-2 bg-[#1A1A1A] rounded-full text-[#CCFF00]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">{totalCustomers} Customer</h3>
            <span className="text-[10px] text-slate-500 font-semibold mt-1 flex items-center gap-1">
              <Activity className="w-3 h-3 text-[#CCFF00]" />
              Pelanggan aktif bulan ini
            </span>
          </div>
        </div>
 
        {/* Orders Pending QRIS */}
        <div className="bg-white p-5 bento-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#CCFF00]/5 rounded-full translate-x-6 -translate-y-6 transition-all group-hover:scale-125" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">Verifikasi QRIS</span>
            <div className="p-2 bg-[#1A1A1A] rounded-full text-[#CCFF00]">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">{orderPendingCount} Order</h3>
            <span className="text-[10px] text-amber-600 font-extrabold mt-1 flex items-center gap-1 animate-pulse">
              ● Menunggu Pembayaran
            </span>
          </div>
        </div>
 
        {/* Total Products */}
        <div className="bg-white p-5 bento-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#CCFF00]/5 rounded-full translate-x-6 -translate-y-6 transition-all group-hover:scale-125" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">Katalog Vape</span>
            <div className="p-2 bg-[#1A1A1A] rounded-full text-[#CCFF00]">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">{totalProducts} SKUs</h3>
            <span className="text-[10px] text-[#1A1A1A] font-bold mt-1 flex items-center gap-1">
              <Box className="w-3 h-3 text-[#CCFF00]" />
              {outOfStock.length} produk kosong
            </span>
          </div>
        </div>
 
      </div>
 
      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Chart (2/3 width) */}
        <div className="lg:col-span-2 bg-white p-5 bento-card flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Grafik Penjualan Harian</h2>
              <p className="text-[11px] text-slate-400">Menampilkan nilai omset penjualan terverifikasi 7 hari terakhir.</p>
            </div>
            <div className="bg-[#1A1A1A] px-3 py-1 rounded-full text-[10px] font-mono font-bold text-[#CCFF00]">
              Realtime Sync
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData} margin={{ top: 5, right: 5, left: 15, bottom: 5 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#CCFF00" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#CCFF00" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fontSize: 9, fill: "#94a3b8" }} 
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fontSize: 9, fill: "#94a3b8" }}
                  tickFormatter={(val) => `Rp${val / 1000}k`}
                />
                <Tooltip 
                  formatter={(val: any) => [formatRp(val), "Penjualan"]} 
                  labelStyle={{ fontSize: 10, fontWeight: "bold" }}
                  contentStyle={{ background: "#ffffff", border: "1px solid #f1f5f9", borderRadius: "10px", fontSize: 11 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#CCFF00" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#salesGrad)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
 
        {/* Inventory Warning Alerts (1/3 width) */}
        <div className="bg-white p-5 bento-card flex flex-col">
          <h2 className="text-sm font-bold text-slate-900 mb-1">Peringatan Kritis Stok</h2>
          <p className="text-[11px] text-slate-400 mb-4">Daftar produk dengan persediaan menipis (&le; 5 item).</p>
          
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[250px] pr-1">
            {products.filter(p => p.stock <= 5).map(prod => (
              <div 
                key={prod.id} 
                className="flex items-center justify-between p-2.5 rounded-xl border border-rose-50 bg-rose-50/20 text-rose-950"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded bg-white border border-rose-100 overflow-hidden flex-shrink-0">
                    <img src={prod.images[0] || undefined} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-bold tracking-tight text-slate-800 line-clamp-1">{prod.name}</span>
                    <span className="text-[10px] text-slate-400">SKU: {prod.sku}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    prod.stock === 0 ? "bg-red-500 text-white" : "bg-rose-100 text-rose-700"
                  }`}>
                    {prod.stock === 0 ? "KOSONG" : `${prod.stock} Pcs`}
                  </span>
                </div>
              </div>
            ))}
            {products.filter(p => p.stock <= 5).length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-center text-slate-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                <span className="text-xs font-bold">Semua Aman</span>
                <span className="text-[10px] text-slate-400">Stok seluruh katalog mencukupi.</span>
              </div>
            )}
          </div>
        </div>
 
      </div>
 
      {/* Bottom recent orders */}
      <div className="bg-white p-5 bento-card">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Pesanan Masuk Terbaru</h2>
            <p className="text-[11px] text-slate-400">Pantau transaksi dan proses pesanan dropship secara real-time.</p>
          </div>
          <span className="text-xs text-slate-500 font-mono">Total: {orders.length} transaksi</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="pb-3 pl-3">Order ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Produk</th>
                <th className="pb-3">Total Pembayaran</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((order) => (
                <tr key={order.id} className="text-xs hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 pl-3 font-mono font-bold text-slate-900">{order.id}</td>
                  <td className="py-3.5">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800">{order.customerName}</span>
                      <span className="text-[10px] text-slate-400">{order.customerEmail}</span>
                    </div>
                  </td>
                  <td className="py-3.5">
                    <span className="font-semibold text-slate-600 line-clamp-1 max-w-[200px]">
                      {order.items.map(item => `${item.productName} (x${item.quantity})`).join(", ")}
                    </span>
                  </td>
                  <td className="py-3.5 font-bold text-slate-950">
                    {formatRp(order.total)}
                    <span className="text-[9px] text-slate-400 block font-normal">Kode Unik: +{order.uniqueCode}</span>
                  </td>
                  <td className="py-3.5">
                    <span className={`text-[9px] font-black px-2.5 py-1 rounded-full uppercase ${
                      order.status === OrderStatus.WAITING_PAYMENT ? "bg-amber-100 text-amber-700" :
                      order.status === OrderStatus.PAID ? "bg-emerald-100 text-emerald-800" :
                      order.status === OrderStatus.PROCESSING ? "bg-blue-100 text-blue-800" :
                      order.status === OrderStatus.SHIPPING ? "bg-purple-100 text-purple-800" :
                      order.status === OrderStatus.COMPLETED ? "bg-teal-100 text-teal-800" :
                      "bg-rose-100 text-rose-800"
                    }`}>
                      {order.status === OrderStatus.WAITING_PAYMENT ? "Menunggu Verifikasi" : order.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-slate-400 font-mono text-[10px]">
                    {new Date(order.createdAt).toLocaleString("id-ID")}
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400 font-semibold">
                    Belum ada riwayat transaksi masuk.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
