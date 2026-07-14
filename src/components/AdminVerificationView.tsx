/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { CheckCircle, XCircle, AlertCircle, FileText, Check, MessageSquare } from "lucide-react";
import { useVapeStore } from "../store/useVapeStore";
import { OrderStatus } from "../types";

export default function AdminVerificationView() {
  const { orders, fetchOrders, verifyPayment } = useVapeStore();

  useEffect(() => {
    fetchOrders();
  }, []);

  const waitingOrders = orders.filter(o => o.status === OrderStatus.WAITING_PAYMENT);

  const handleVerify = async (orderId: string) => {
    const success = await verifyPayment(orderId, "VERIFY");
    if (success) {
      alert(`Pembayaran order ${orderId} berhasil diverifikasi! Stok produk terpotong otomatis.`);
    }
  };

  const handleReject = async (orderId: string) => {
    const success = await verifyPayment(orderId, "REJECT");
    if (success) {
      alert(`Pembayaran order ${orderId} berhasil ditolak.`);
    }
  };

  const formatRp = (val: number) => {
    return "Rp" + val.toLocaleString("id-ID");
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 bento-card">
        <h1 className="text-xl font-extrabold text-[#1A1A1A] tracking-tight uppercase">Verifikasi Pembayaran<span className="text-[#CCFF00]">.</span></h1>
        <p className="text-xs text-slate-500 mt-1">
          Cocokkan nominal mutasi bank/QRIS Anda dengan nominal unik yang dibayarkan oleh customer di bawah ini.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {waitingOrders.map((order) => (
          <div 
            key={order.id} 
            className="bg-white p-5 bento-card flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-4 border-l-[#CCFF00]"
          >
            {/* Left detail area */}
            <div className="space-y-3 text-left">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold px-2.5 py-1 bg-[#1A1A1A] text-[#CCFF00] rounded-lg">
                  {order.id}
                </span>
                <span className="text-slate-400 text-xs">
                  {new Date(order.createdAt).toLocaleString("id-ID")}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Customer: <span className="font-extrabold text-slate-950">{order.customerName}</span> ({order.customerEmail})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  No. HP: {order.shippingAddress.phone}
                </p>
              </div>

              {/* Items Summary */}
              <div className="p-3 bg-[#F5F5F7] rounded-xl space-y-1 border border-slate-150">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Daftar Belanja:</span>
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-xs text-slate-600 font-medium">
                    <span>{item.productName} (x{item.quantity})</span>
                    <span>{formatRp(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              {order.notes && (
                <p className="text-xs text-slate-500 bg-[#F5F5F7] p-2 rounded-lg border border-slate-150">
                  <span className="font-bold text-[#1A1A1A]">Catatan Pembeli:</span> "{order.notes}"
                </p>
              )}

              {/* Bukti Pembayaran */}
              {order.paymentReceiptUrl ? (
                <div className="p-3 bg-emerald-50 rounded-xl space-y-1.5 border border-emerald-100 text-left">
                  <span className="text-[10px] font-bold text-emerald-800 block uppercase">Bukti Pembayaran Pelanggan:</span>
                  <div className="flex items-center gap-3">
                    <a href={order.paymentReceiptUrl} target="_blank" rel="noreferrer" className="w-20 h-20 border border-emerald-200 rounded-lg overflow-hidden bg-white p-1 block shadow-sm flex-shrink-0">
                      <img src={order.paymentReceiptUrl} alt="Bukti Transfer" className="w-full h-full object-contain" />
                    </a>
                    <div className="space-y-1">
                      <p className="text-[10px] text-emerald-700 font-bold">Bukti Pembayaran Terunggah</p>
                      <a href={order.paymentReceiptUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] text-slate-800 hover:underline font-extrabold bg-white px-2.5 py-1 rounded-md border border-slate-200">
                        <FileText className="w-3.5 h-3.5 text-slate-600" />
                        Buka Ukuran Penuh
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-150 text-left">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Bukti Pembayaran Pelanggan:</span>
                  <p className="text-[10px] text-slate-500 italic mt-0.5">Belum ada bukti pembayaran yang diunggah oleh pelanggan.</p>
                </div>
              )}
            </div>

            {/* Right transaction value and verification triggers */}
            <div className="w-full md:w-auto p-4 bg-[#F5F5F7] rounded-2xl border border-slate-200/50 flex flex-col sm:flex-row md:flex-col justify-between items-center gap-4 min-w-[240px]">
              <div className="text-center sm:text-left md:text-center space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Total Mutasi QRIS</span>
                
                {/* Visual indicator of the dynamic unique payment code */}
                <span className="text-2xl font-black text-[#1A1A1A] font-mono tracking-tight block">
                  {formatRp(order.total)}
                </span>
                <span className="text-[10px] text-[#CCFF00] bg-[#1A1A1A] font-bold px-2.5 py-1 rounded-full inline-block">
                  Kode Unik: +{order.uniqueCode}
                </span>
              </div>

              {/* Action Trigger Buttons */}
              <div className="flex gap-2 w-full sm:w-auto md:w-full">
                <button
                  id={`btn-verify-order-${order.id}`}
                  onClick={() => handleVerify(order.id)}
                  className="flex-1 flex items-center justify-center gap-1 px-4 py-2.5 bg-[#CCFF00] hover:bg-[#b5e600] text-[#1A1A1A] font-black text-xs rounded-xl transition-all shadow-md shadow-[#CCFF00]/10 cursor-pointer"
                >
                  <Check className="w-4.5 h-4.5" />
                  VERIFIKASI
                </button>
                <button
                  id={`btn-reject-order-${order.id}`}
                  onClick={() => handleReject(order.id)}
                  className="flex-1 flex items-center justify-center gap-1 px-4 py-2.5 bg-[#1A1A1A] hover:bg-rose-600 hover:text-white text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                >
                  <XCircle className="w-4.5 h-4.5" />
                  REJECT
                </button>
              </div>
            </div>

          </div>
        ))}

        {waitingOrders.length === 0 && (
          <div className="bg-white p-12 bento-card text-center flex flex-col items-center justify-center gap-3">
            <CheckCircle className="w-12 h-12 text-[#CCFF00] bg-[#1A1A1A] p-2 rounded-full" />
            <h3 className="font-extrabold text-[#1A1A1A]">Semua Pembayaran Bersih</h3>
            <p className="text-slate-400 text-xs max-w-sm">
              Tidak ada order menunggu verifikasi pembayaran. Semua transaksi yang masuk telah diproses.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
