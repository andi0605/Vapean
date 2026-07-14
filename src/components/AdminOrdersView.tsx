/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { 
  ShoppingCart, Copy, Check, MessageSquare, AlertCircle, 
  ExternalLink, Truck, CheckCircle2, ChevronDown 
} from "lucide-react";
import { useVapeStore } from "../store/useVapeStore";
import { OrderStatus, Order } from "../types";

export default function AdminOrdersView() {
  const { orders, fetchOrders, updateOrderStatus } = useVapeStore();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCopyTemplate = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    const success = await updateOrderStatus(orderId, newStatus);
    if (success) {
      alert(`Status pesanan ${orderId} berhasil diubah menjadi ${newStatus}!`);
      if (selectedOrder?.id === orderId) {
        const updated = orders.find(o => o.id === orderId);
        if (updated) setSelectedOrder(updated);
      }
    }
  };

  const handleMarkSupplierOrdered = async (orderId: string) => {
    const success = await updateOrderStatus(orderId, OrderStatus.PROCESSING, true);
    if (success) {
      alert(`Pesanan ${orderId} berhasil ditandai sebagai: PESAN KE SUPPLIER AKTIF.`);
      const updated = orders.find(o => o.id === orderId);
      if (updated) setSelectedOrder(updated);
    }
  };

  const formatRp = (val: number) => {
    return "Rp" + val.toLocaleString("id-ID");
  };

  const filteredOrders = statusFilter === "ALL" 
    ? orders 
    : orders.filter(o => o.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white p-6 bento-card gap-4">
        <div className="text-left">
          <h1 className="text-xl font-extrabold text-[#1A1A1A] tracking-tight uppercase">Daftar Order & Dropship<span className="text-[#CCFF00]">.</span></h1>
          <p className="text-xs text-slate-500 mt-1">
            Kelola transaksi masuk, ganti status pengiriman, dan salin template pemesanan langsung ke Supplier.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap gap-2">
          {["ALL", "WAITING_PAYMENT", "PAID", "PROCESSING", "SHIPPING", "COMPLETED", "CANCELLED"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-[10px] font-bold rounded-lg border tracking-wide transition-all cursor-pointer ${
                statusFilter === status
                  ? "bg-[#CCFF00] text-[#1A1A1A] border-[#CCFF00]"
                  : "bg-[#1A1A1A] text-slate-300 border-none hover:bg-black"
              }`}
            >
              {status === "ALL" ? "SEMUA" : status}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Orders List Area */}
        <div className="lg:col-span-2 space-y-3">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              onClick={() => setSelectedOrder(order)}
              className={`p-4 bg-white bento-card transition-all cursor-pointer text-left relative ${
                selectedOrder?.id === order.id
                  ? "border-[#CCFF00] ring-2 ring-[#CCFF00]/10"
                  : "hover:border-slate-300"
              }`}
            >
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-slate-950">{order.id}</span>
                    <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                      order.status === OrderStatus.WAITING_PAYMENT ? "bg-amber-100 text-amber-800" :
                      order.status === OrderStatus.PAID ? "bg-emerald-100 text-emerald-800" :
                      order.status === OrderStatus.PROCESSING ? "bg-blue-100 text-blue-800" :
                      order.status === OrderStatus.SHIPPING ? "bg-purple-100 text-purple-800" :
                      order.status === OrderStatus.COMPLETED ? "bg-teal-100 text-teal-800" :
                      "bg-rose-100 text-rose-800"
                    }`}>
                      {order.status}
                    </span>
                    {order.supplierOrdered && (
                      <span className="bg-[#1A1A1A] text-[#CCFF00] text-[8px] font-black px-2 py-0.5 rounded">
                        DROPSHIP ORDERED
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-bold text-xs text-slate-800">
                      Pelanggan: <span className="font-extrabold text-slate-950">{order.customerName}</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-1">
                      {order.items.map(i => `${i.productName} (x${i.quantity})`).join(", ")}
                    </p>
                  </div>
                </div>

                <div className="text-right flex flex-col justify-between items-end h-full">
                  <span className="font-black text-slate-950 text-sm">{formatRp(order.total)}</span>
                  <span className="text-[10px] text-slate-400 font-mono mt-2">
                    {new Date(order.createdAt).toLocaleDateString("id-ID")}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {filteredOrders.length === 0 && (
            <div className="bg-white p-12 bento-card text-center text-slate-400 font-semibold">
              Tidak ada pesanan masuk dalam kategori ini.
            </div>
          )}
        </div>

        {/* Dropship & Order Status detail sidebar */}
        <div className="bg-white p-5 bento-card h-fit text-left">
          {selectedOrder ? (
            <div className="space-y-6">
              
              {/* Heading */}
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Order Detail</span>
                  <span className="font-mono text-xs font-bold text-slate-900">{selectedOrder.id}</span>
                </div>
                <h2 className="text-base font-extrabold text-[#1A1A1A] mt-1">{selectedOrder.customerName}</h2>
                <span className="text-xs text-slate-500">{selectedOrder.customerEmail}</span>
              </div>

              {/* Order Status Controller */}
              <div className="p-4 bg-[#F5F5F7] rounded-xl border border-slate-100 space-y-3">
                <span className="text-xs font-bold text-slate-700 block">Ubah Status Transaksi</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "PROCESSING", label: "Diproses" },
                    { id: "SHIPPING", label: "Dikirim" },
                    { id: "COMPLETED", label: "Selesai" },
                    { id: "CANCELLED", label: "Batalkan" }
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => handleStatusChange(selectedOrder.id, btn.id)}
                      className={`px-2.5 py-1.5 text-[10px] font-bold rounded-lg border-none text-center transition-all cursor-pointer ${
                        selectedOrder.status === btn.id
                          ? "bg-[#CCFF00] text-[#1A1A1A]"
                          : "bg-[#1A1A1A] text-white hover:bg-black"
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dropship Supplier template */}
              <div className="border border-purple-100 bg-[#F5F5F7] p-4 rounded-xl space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-slate-700" />
                    <span className="text-xs font-black text-[#1A1A1A]">Dropship Supplier</span>
                  </div>
                  {selectedOrder.supplierOrdered ? (
                    <span className="text-[9px] font-extrabold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                      Selesai Dipesan
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                      Siap Diorder
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 leading-normal">
                  Salin template pesanan di bawah ini untuk dikirim langsung ke Supplier Anda (lewat WA/Email):
                </p>

                <div className="relative bg-[#1A1A1A] text-slate-100 p-3.5 rounded-lg font-mono text-[10px] leading-relaxed whitespace-pre-wrap select-all">
                  {selectedOrder.supplierOrderTemplate}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleCopyTemplate(selectedOrder.supplierOrderTemplate || "")}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-[#CCFF00] hover:bg-[#b5e600] text-[#1A1A1A] font-extrabold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    {copySuccess ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copySuccess ? "Tersalin!" : "Copy Template"}
                  </button>
                  
                  {!selectedOrder.supplierOrdered && selectedOrder.status === OrderStatus.PAID && (
                    <button
                      onClick={() => handleMarkSupplierOrdered(selectedOrder.id)}
                      className="p-2 bg-[#1A1A1A] hover:bg-black text-[#CCFF00] font-bold rounded-lg text-xs cursor-pointer"
                      title="Tandai Sudah Dipesankan"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Delivery Address */}
              <div className="space-y-1.5 text-xs text-slate-600">
                <span className="font-bold text-slate-800">Alamat Pengiriman:</span>
                <p className="p-3 bg-[#F5F5F7] border border-slate-200/50 rounded-xl leading-relaxed">
                  <span className="font-bold text-slate-900 block">{selectedOrder.shippingAddress.recipientName}</span>
                  {selectedOrder.shippingAddress.street}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.province} ({selectedOrder.shippingAddress.postalCode})
                </p>
              </div>

              {/* Bukti Pembayaran */}
              <div className="space-y-1.5 text-xs text-slate-600">
                <span className="font-bold text-slate-800">Bukti Pembayaran:</span>
                {selectedOrder.paymentReceiptUrl ? (
                  <div className="p-3 bg-emerald-50 rounded-xl space-y-1.5 border border-emerald-100 flex items-center gap-3">
                    <a href={selectedOrder.paymentReceiptUrl} target="_blank" rel="noreferrer" className="w-14 h-14 border border-emerald-200 rounded-lg overflow-hidden bg-white p-1 block shadow-sm flex-shrink-0">
                      <img src={selectedOrder.paymentReceiptUrl} alt="Bukti Transfer" className="w-full h-full object-contain" />
                    </a>
                    <div className="space-y-1 text-left">
                      <p className="text-[10px] text-emerald-700 font-bold">Bukti Pembayaran Terunggah</p>
                      <a href={selectedOrder.paymentReceiptUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[9px] text-slate-800 hover:underline font-extrabold bg-white px-2 py-0.5 rounded border border-slate-200">
                        Buka Ukuran Penuh
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/50 text-slate-500 italic text-[10px]">
                    Belum ada bukti pembayaran yang diunggah oleh pelanggan.
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
              <ShoppingCart className="w-10 h-10 text-slate-300 mb-2" />
              <span className="text-xs font-bold text-[#1A1A1A]">Pilih Pesanan</span>
              <span className="text-[10px] text-slate-400 mt-1">Pilih salah satu pesanan di daftar untuk mengelola status & dropship supplier.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
