/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { 
  ShoppingBag, Search, Plus, Trash2, Edit2, Check, ArrowRight, 
  HelpCircle, Copy, CheckCircle2, ChevronRight, Filter, RefreshCw, Database,
  MapPin, MessageSquare, ShieldCheck, Mail, Clock, Phone, AlertTriangle, Star, LogIn, ExternalLink
} from "lucide-react";
import { useVapeStore } from "./store/useVapeStore";
import { Product, Order, OrderStatus } from "./types";

// Modular Component Imports
import BrandMarquee from "./components/BrandMarquee";
import CustomerHeader from "./components/CustomerHeader";
import AdminSidebar from "./components/AdminSidebar";
import DashboardStatsPanel from "./components/DashboardStatsPanel";
import ProductCard from "./components/ProductCard";
import Newsletter from "./components/Newsletter";
import Footer from "./components/Footer";
import AdminVerificationView from "./components/AdminVerificationView";
import AdminOrdersView from "./components/AdminOrdersView";

export default function App() {
  const {
    currentDomain, setDomain, products, brands, categories, settings,
    banners, promotions, orders, cart, appliedPromo, filters, loading,
    fetchInitialData, fetchProducts, fetchOrders, fetchReviews, reviews,
    addToCart, updateCartQty, removeFromCart, applyPromoCode, removePromo,
    checkout, createProduct, updateProduct, deleteProduct, adjustStock,
    createBrand, deleteBrand, createCategory, deleteCategory, createPromo,
    deletePromo, approveReview, deleteReview, updateSettings, submitReview,
    adminUsers, createAdminUser, deleteAdminUser, uploadPaymentReceipt
  } = useVapeStore();

  // Navigation states
  const [customerTab, setCustomerTab] = useState("home");
  const [adminTab, setAdminTab] = useState("dashboard");
  const [showCart, setShowCart] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Admin Login states
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Manage admin users states
  const [newAdminUsername, setNewAdminUsername] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [adminUserError, setAdminUserError] = useState("");
  const [adminUserSuccess, setAdminUserSuccess] = useState("");

  // Form states
  const [voucherCode, setVoucherCode] = useState("");
  const [checkoutName, setCheckoutName] = useState("Michael");
  const [checkoutPhone, setCheckoutPhone] = useState("081298765432");
  const [checkoutStreet, setCheckoutStreet] = useState("Apartment Gading Icon Tower B Fl. 12");
  const [checkoutCity, setCheckoutCity] = useState("Jakarta Timur");
  const [checkoutProvince, setCheckoutProvince] = useState("DKI Jakarta");
  const [checkoutPostalCode, setCheckoutPostalCode] = useState("13260");
  const [checkoutNotes, setCheckoutNotes] = useState("");
  
  // Checkout Process flow states
  const [activeCheckoutOrder, setActiveCheckoutOrder] = useState<Order | null>(null);

  // Product CRUD states
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState("");
  const [pSKU, setPSKU] = useState("");
  const [pBrandId, setPBrandId] = useState("");
  const [pCategoryId, setPCategoryId] = useState("");
  const [pCostPrice, setPCostPrice] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pDiscountPercent, setPDiscountPercent] = useState("");
  const [pDescription, setPDescription] = useState("");
  const [pStock, setPStock] = useState("");
  const [pImageUrl, setPImageUrl] = useState("");
  const [pFeatured, setPFeatured] = useState(false);

  // Quick entities creation
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandDesc, setNewBrandDesc] = useState("");
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newPromoCode, setNewPromoCode] = useState("");
  const [newPromoType, setNewPromoType] = useState<"PERCENT"|"FIXED">("PERCENT");
  const [newPromoVal, setNewPromoVal] = useState("");
  const [newPromoMinTx, setNewPromoMinTx] = useState("");
  const [newPromoDesc, setNewPromoDesc] = useState("");

  // Review submission inside product detail modal
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");

  // Admin settings edit form
  const [editWebName, setEditWebName] = useState("");
  const [editWaNum, setEditWaNum] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editHours, setEditHours] = useState("");
  const [editOpenHour, setEditOpenHour] = useState(10);
  const [editCloseHour, setEditCloseHour] = useState(18);
  const [editAddress, setEditAddress] = useState("");

  // QRIS Static & AI Check states
  const [qrisImageFileBase64, setQrisImageFileBase64] = useState("");
  const [qrisInputString, setQrisInputString] = useState("");
  const [aiVerifying, setAiVerifying] = useState(false);
  const [validationResult, setValidationResult] = useState<{ isValid: boolean; message: string; merchantName?: string } | null>(null);

  // Supabase Connection Status states
  const [supabaseStatus, setSupabaseStatus] = useState<any>(null);
  const [loadingSupabaseStatus, setLoadingSupabaseStatus] = useState(false);
  const [pushingSupabase, setPushingSupabase] = useState(false);
  const [pushResult, setPushResult] = useState<{ success: boolean; message: string } | null>(null);

  const fetchSupabaseStatus = async () => {
    setLoadingSupabaseStatus(true);
    try {
      const res = await fetch("/api/admin/supabase-status");
      if (res.ok) {
        const data = await res.json();
        setSupabaseStatus(data);
      }
    } catch (err) {
      console.error("Failed to fetch Supabase status:", err);
    } finally {
      setLoadingSupabaseStatus(false);
    }
  };

  const handlePushSupabase = async () => {
    setPushingSupabase(true);
    setPushResult(null);
    try {
      const res = await fetch("/api/admin/supabase-push", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const data = await res.json();
      setPushResult({
        success: data.success,
        message: data.message
      });
      // Refresh status
      fetchSupabaseStatus();
    } catch (err: any) {
      setPushResult({
        success: false,
        message: err?.message || "Gagal menghubungi server untuk sinkronisasi."
      });
    } finally {
      setPushingSupabase(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
    fetchOrders();
    fetchReviews();
  }, []);

  useEffect(() => {
    if (adminTab === "settings") {
      fetchSupabaseStatus();
    }
  }, [adminTab]);

  useEffect(() => {
    if (settings) {
      setEditWebName(settings.websiteName);
      setEditWaNum(settings.whatsappNumber);
      setEditEmail(settings.email);
      setEditHours(settings.operationalHours);
      setEditOpenHour(settings.openHour ?? 10);
      setEditCloseHour(settings.closeHour ?? 18);
      setEditAddress(settings.address);
    }
  }, [settings]);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voucherCode) return;
    const success = await applyPromoCode(voucherCode);
    if (success) {
      alert("Voucher promo berhasil diterapkan!");
    } else {
      alert("Voucher tidak valid atau sudah kadaluarsa.");
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const order = await checkout(
      checkoutName,
      "customer@vapean.id",
      {
        recipientName: checkoutName,
        phone: checkoutPhone,
        street: checkoutStreet,
        city: checkoutCity,
        province: checkoutProvince,
        postalCode: checkoutPostalCode,
      },
      checkoutNotes
    );

    if (order) {
      setActiveCheckoutOrder(order);
      setShowCart(false);
    } else {
      alert("Checkout gagal. Silakan coba kembali.");
    }
  };

  const triggerWhatsAppRedirect = (order: Order) => {
    const waNumber = settings?.whatsappNumber || "6281234567890";
    
    const text = `Halo Admin Vapean.
Saya sudah melakukan pembayaran.

Order ID :
${order.id}

Unique Code :
${order.uniqueCode}

Nama :
${order.customerName}

Total :
Rp${order.total.toLocaleString("id-ID")}

Jam Bayar :
${new Date().toLocaleTimeString("id-ID")} WIB

Metode :
QRIS

Mohon dilakukan verifikasi.
Terima kasih.`;

    const url = `https://api.whatsapp.com/send?phone=${waNumber}&text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
    setActiveCheckoutOrder(null);
  };

  // Product edit action pre-loader
  const handleEditProductClick = (prod: Product) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPSKU(prod.sku);
    setPBrandId(prod.brandId);
    setPCategoryId(prod.categoryId);
    setPCostPrice(String(prod.costPrice));
    setPPrice(String(prod.price));
    setPDiscountPercent(String(prod.discountPercent || 0));
    setPDescription(prod.description);
    setPStock(String(prod.stock));
    setPImageUrl(prod.images[0]);
    setPFeatured(prod.featured);
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
       name: pName,
       sku: pSKU,
       brandId: pBrandId,
       categoryId: pCategoryId,
       costPrice: Number(pCostPrice),
       price: Number(pPrice),
      discountPercent: Number(pDiscountPercent),
      description: pDescription,
      stock: Number(pStock),
      images: [pImageUrl],
      featured: pFeatured,
    };

    let success = false;
    if (editingProduct) {
      success = await updateProduct(editingProduct.id, payload);
      if (success) alert("Produk berhasil diupdate!");
    } else {
      success = await createProduct(payload);
      if (success) alert("Produk baru berhasil ditambahkan!");
    }

    if (success) {
      setShowProductForm(false);
      setEditingProduct(null);
      // reset form
      setPName("");
      setPSKU("");
      setPCostPrice("");
      setPPrice("");
      setPDiscountPercent("");
      setPDescription("");
      setPStock("");
      setPImageUrl("");
      setPFeatured(false);
    }
  };

  const handleDeleteProductClick = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus produk ini dari katalog?")) {
      const success = await deleteProduct(id);
      if (success) alert("Produk berhasil dihapus!");
    }
  };

  const handleAddBrandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName) return;
    const success = await createBrand(newBrandName, newBrandDesc);
    if (success) {
      alert("Brand baru berhasil ditambahkan!");
      setNewBrandName("");
      setNewBrandDesc("");
    }
  };

  const handleAddCatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;
    const success = await createCategory(newCatName, newCatDesc);
    if (success) {
      alert("Kategori baru berhasil ditambahkan!");
      setNewCatName("");
      setNewCatDesc("");
    }
  };

  const handleAddPromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoCode || !newPromoVal) return;
    const success = await createPromo({
      code: newPromoCode,
      discountType: newPromoType,
      discountValue: Number(newPromoVal),
      minTransaction: Number(newPromoMinTx) || 0,
      description: newPromoDesc,
      isActive: true,
      expiryDate: "2026-12-31"
    });
    if (success) {
      alert("Voucher promo berhasil dibuat!");
      setNewPromoCode("");
      setNewPromoVal("");
      setNewPromoMinTx("");
      setNewPromoDesc("");
    }
  };

  const handleUpdateSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await updateSettings({
      websiteName: editWebName,
      whatsappNumber: editWaNum,
      email: editEmail,
      operationalHours: editHours,
      openHour: Number(editOpenHour),
      closeHour: Number(editCloseHour),
      address: editAddress
    });
    if (result.success) {
      alert("Pengaturan website berhasil disimpan!");
    } else {
      alert(result.message || "Gagal menyimpan pengaturan website.");
    }
  };

  const handleQrisFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setQrisImageFileBase64(reader.result as string);
        setValidationResult(null); // Clear previous results on new upload
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVerifyQrisAI = async () => {
    if (!qrisImageFileBase64 && !qrisInputString) {
      alert("Silakan pilih file gambar QRIS atau masukkan String QRIS terlebih dahulu!");
      return;
    }
    setAiVerifying(true);
    setValidationResult(null);
    try {
      const res = await fetch("/api/settings/validate-qris", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: qrisImageFileBase64 || undefined,
          qrisString: qrisInputString || undefined
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setValidationResult({
          isValid: true,
          merchantName: data.merchantName,
          message: data.message
        });
      } else {
        setValidationResult({
          isValid: false,
          message: data.message || data.error || "Gagal melakukan verifikasi AI QRIS."
        });
      }
    } catch (err) {
      setValidationResult({
        isValid: false,
        message: "Gagal menghubungkan ke server untuk analisis AI."
      });
    } finally {
      setAiVerifying(false);
    }
  };

  const handleSaveVerifiedQris = async () => {
    if (!validationResult || !validationResult.isValid) {
      alert("Harap lakukan verifikasi QRIS via Google Vision AI dengan sukses sebelum menyimpan!");
      return;
    }
    const result = await updateSettings({
      qrisCodeUrlUrl: qrisImageFileBase64 || settings?.qrisCodeUrlUrl,
      qrisString: qrisInputString || settings?.qrisString,
      qrisMerchantName: validationResult.merchantName || "Verified Merchant"
    });
    if (result.success) {
      alert("Static QRIS pembayaran berhasil disimpan! Website Vapean kini aktif dan beroperasi kembali.");
      setQrisImageFileBase64("");
      setQrisInputString("");
      setValidationResult(null);
    } else {
      alert(result.message || "Gagal menyimpan QRIS ke sistem.");
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername.trim() || !loginPassword.trim()) {
      setLoginError("Username dan password wajib diisi!");
      return;
    }
    setLoginError("");
    try {
      const res = await fetch("/api/admin-users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, password: loginPassword })
      });
      const data = await res.json();
      if (res.ok) {
        setDomain("admin");
        setShowAdminLoginModal(false);
      } else {
        setLoginError(data.error || "Login gagal.");
      }
    } catch (err) {
      setLoginError("Koneksi server gagal.");
    }
  };

  const handleCreateAdminUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminUserError("");
    setAdminUserSuccess("");

    if (!newAdminUsername.trim() || !newAdminPassword.trim()) {
      setAdminUserError("Username dan password wajib diisi!");
      return;
    }

    const res = await createAdminUser(newAdminUsername, newAdminPassword);
    if (res.success) {
      setAdminUserSuccess(`User admin '${newAdminUsername.trim().toLowerCase()}' berhasil ditambahkan!`);
      setNewAdminUsername("");
      setNewAdminPassword("");
    } else {
      setAdminUserError(res.error || "Gagal membuat user admin.");
    }
  };

  const handleDeleteAdminUserClick = async (username: string) => {
    setAdminUserError("");
    setAdminUserSuccess("");

    if (confirm(`Apakah Anda yakin ingin menghapus akses admin untuk '${username}'?`)) {
      const res = await deleteAdminUser(username);
      if (res.success) {
        setAdminUserSuccess(`Akses admin untuk '${username}' berhasil dihapus.`);
      } else {
        setAdminUserError(res.error || "Gagal menghapus user admin.");
      }
    }
  };

  const handleSubmitReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !revName || !revComment) return;
    const success = await submitReview(selectedProduct.id, revName, revRating, revComment);
    if (success) {
      alert("Ulasan Anda berhasil dikirim! Menunggu verifikasi persetujuan admin.");
      setRevName("");
      setRevComment("");
      setRevRating(5);
    }
  };

  const cartSubtotalBeforePromo = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  let discountValue = 0;
  if (appliedPromo) {
    if (appliedPromo.discountType === "PERCENT") {
      discountValue = Math.round(cartSubtotalBeforePromo * (appliedPromo.discountValue / 100));
      if (appliedPromo.maxDiscount) {
        discountValue = Math.min(discountValue, appliedPromo.maxDiscount);
      }
    } else {
      discountValue = appliedPromo.discountValue;
    }
  }
  const cartGrandTotal = Math.max(0, cartSubtotalBeforePromo - discountValue);

  // Operational Hours Check: openHour to closeHour WIB (Asia/Jakarta timezone)
  const nowInWib = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
  const currentWibHour = nowInWib.getHours();
  const openHourVal = settings?.openHour ?? 10;
  const closeHourVal = settings?.closeHour ?? 18;
  const isOutOfOperationalHours = currentWibHour < openHourVal || currentWibHour >= closeHourVal;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      
      {/* Top Simulated Domain Switcher Bar */}
      <div className="bg-[#1A1A1A] text-slate-400 text-xs py-2 px-4 border-b border-black/15 flex justify-between items-center z-50">
        <div className="flex items-center gap-4">
          <div className="flex gap-1.5">
            <button
              id="switch-to-customer-btn"
              onClick={() => setDomain("customer")}
              className={`px-3 py-1 rounded-full text-[10px] font-black tracking-wider transition-all cursor-pointer ${
                currentDomain === "customer" 
                  ? "bg-[#CCFF00] text-[#1A1A1A] shadow-sm" 
                  : "bg-[#252525] hover:bg-black text-slate-300"
              }`}
            >
              Customer
            </button>
            <button
              id="switch-to-admin-btn"
              onClick={() => {
                if (currentDomain === "admin") return;
                setLoginUsername("");
                setLoginPassword("");
                setLoginError("");
                setShowAdminLoginModal(true);
              }}
              className={`px-3 py-1 rounded-full text-[10px] font-black tracking-wider transition-all cursor-pointer ${
                currentDomain === "admin" 
                  ? "bg-[#CCFF00] text-[#1A1A1A] shadow-sm" 
                  : "bg-[#252525] hover:bg-black text-slate-300"
              }`}
            >
              Admin
            </button>
          </div>
        </div>
      </div>

      {/* RENDER CURRENT DOMAIN PAGE */}
      {currentDomain === "customer" && isOutOfOperationalHours ? (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[85vh] px-4 py-16 bg-slate-950 text-white relative overflow-hidden select-none">
          {/* Giant background Vapean watermark text */}
          <div className="absolute inset-0 flex items-center justify-center overflow-hidden z-0 pointer-events-none">
            <span className="text-[14vw] font-black text-white/[0.03] tracking-[0.25em] uppercase select-none leading-none">
              VAPEAN
            </span>
          </div>

          {/* Diagonal repeating Police line band 1 */}
          <div className="absolute top-[30%] md:top-[35%] left-[-10%] right-[-10%] bg-[#CCFF00] text-slate-950 font-black py-3 md:py-4 uppercase text-[10px] md:text-sm tracking-[0.2em] rotate-[-6deg] transform shadow-2xl z-10 border-y-4 border-slate-950 overflow-hidden whitespace-nowrap">
            <div className="inline-block animate-marquee whitespace-nowrap">
              <span>SEDANG DI LUAR JAM OPERASIONAL • KEMBALI BESOK JAM {String(openHourVal).padStart(2, '0')}:00 • VAPEAN OFFICIAL • SEDANG DI LUAR JAM OPERASIONAL • KEMBALI BESOK JAM {String(openHourVal).padStart(2, '0')}:00 • VAPEAN OFFICIAL • SEDANG DI LUAR JAM OPERASIONAL • KEMBALI BESOK JAM {String(openHourVal).padStart(2, '0')}:00 • VAPEAN OFFICIAL •</span>
            </div>
          </div>

          {/* Diagonal repeating Police line band 2 */}
          <div className="absolute top-[50%] md:top-[55%] left-[-10%] right-[-10%] bg-[#CCFF00] text-slate-950 font-black py-3 md:py-4 uppercase text-[10px] md:text-sm tracking-[0.2em] rotate-[6deg] transform shadow-2xl z-10 border-y-4 border-slate-950 overflow-hidden whitespace-nowrap">
            <div className="inline-block animate-marquee-reverse whitespace-nowrap">
              <span>VAPEAN • TUTUP JAM {String(closeHourVal).padStart(2, '0')}:00 • BUKA JAM {String(openHourVal).padStart(2, '0')}:00 PAGI • KEMBALI BESOK • VAPEAN • TUTUP JAM {String(closeHourVal).padStart(2, '0')}:00 • BUKA JAM {String(openHourVal).padStart(2, '0')}:00 PAGI • KEMBALI BESOK •</span>
            </div>
          </div>

          {/* Card detailing operations */}
          <div className="max-w-md w-full bg-slate-900/95 backdrop-blur-md border border-white/5 p-8 rounded-3xl text-center space-y-6 relative z-20 shadow-2xl shadow-black/50">
            <div className="inline-flex p-4 rounded-2xl bg-slate-950/80 border border-[#CCFF00]/15 mx-auto">
              <Clock className="w-12 h-12 text-[#CCFF00] animate-pulse" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-black tracking-widest text-[#CCFF00] bg-[#CCFF00]/10 px-3 py-1 rounded-full border border-[#CCFF00]/10 inline-block uppercase">
                Toko Sedang Tutup
              </span>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight uppercase leading-none text-slate-100">
                DI LUAR JAM OPERASI
              </h1>
              <p className="text-slate-400 text-xs leading-relaxed max-w-xs mx-auto">
                Vapean beroperasi mulai pukul <strong className="text-slate-200">{String(openHourVal).padStart(2, '0')}:00 Pagi</strong> hingga <strong className="text-slate-200">{String(closeHourVal).padStart(2, '0')}:00 Sore WIB</strong>. Silakan kembali besok!
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-500 block">Waktu WIB Saat Ini:</span>
                <p className="text-sm font-black font-mono text-[#CCFF00] mt-1">
                  {nowInWib.toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit', second: '2-digit' })} WIB
                </p>
              </div>

              {/* Subdued Entry Link for Admins */}
              <button
                onClick={() => {
                  setLoginUsername("");
                  setLoginPassword("");
                  setLoginError("");
                  setShowAdminLoginModal(true);
                }}
                className="mt-2 text-[10px] text-slate-500 hover:text-[#CCFF00] font-bold transition-colors uppercase tracking-wider block mx-auto underline cursor-pointer"
              >
                Masuk Sebagai Administrator
              </button>
            </div>
          </div>
        </div>
      ) : currentDomain === "customer" && !settings?.qrisCodeUrlUrl ? (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[85vh] px-4 py-16 bg-slate-950 text-white relative overflow-hidden">
          {/* Decorative blur elements */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#CCFF00]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-xl w-full text-center space-y-8 relative z-10">
            <div className="inline-flex p-4 rounded-3xl bg-slate-900 border border-[#CCFF00]/20 shadow-xl shadow-[#CCFF00]/5">
              <AlertTriangle className="w-16 h-16 text-[#CCFF00] animate-pulse" />
            </div>
            
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase leading-none text-slate-50">
                WEB SEDANG DALAM <br />
                <span className="text-[#CCFF00]">PERBAIKAN</span>
              </h1>
              <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
                Website Vapean sedang dalam pemeliharaan sistem pembayaran. Mohon maaf atas ketidaknyamanan ini, kami akan segera kembali melayani Anda.
              </p>
            </div>

            <div className="w-full bg-[#CCFF00] text-slate-950 font-black py-3 uppercase text-[10px] md:text-xs tracking-[0.15em] shadow-lg rounded-2xl overflow-hidden whitespace-nowrap border-y-2 border-slate-950">
              <div className="inline-block animate-marquee whitespace-nowrap">
                <span>MENUNGGU KONFIGURASI QRIS OLEH ADMINISTRATOR • WEBSITE DITANGGUHKAN SEMENTARA • STATUS TOKO: MAINTENANCE • </span>
                <span>MENUNGGU KONFIGURASI QRIS OLEH ADMINISTRATOR • WEBSITE DITANGGUHKAN SEMENTARA • STATUS TOKO: MAINTENANCE • </span>
                <span>MENUNGGU KONFIGURASI QRIS OLEH ADMINISTRATOR • WEBSITE DITANGGUHKAN SEMENTARA • STATUS TOKO: MAINTENANCE • </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <button
                onClick={() => {
                  setLoginUsername("");
                  setLoginPassword("");
                  setLoginError("");
                  setShowAdminLoginModal(true);
                }}
                className="px-6 py-3 bg-[#CCFF00] hover:bg-[#b0db00] text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                Masuk Panel Admin
              </button>
            </div>
          </div>
        </div>
      ) : currentDomain === "customer" ? (
        // -----------------------------------------------------------------
        // CUSTOMER SHOP WEBSITE VIEW (vapean.id)
        // -----------------------------------------------------------------
        <div className="flex-1 flex flex-col justify-between">
          
          <CustomerHeader 
            activeTab={customerTab} 
            setActiveTab={setCustomerTab} 
            setShowCart={setShowCart} 
          />

          {/* Render Active Customer Tab */}
          <main className="flex-1">
            
            {customerTab === "home" && (
              <div className="space-y-16 pb-16">
                


                {/* Infinite Moving Marquee Section */}
                <BrandMarquee />

                {/* Featured Products */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                  <div className="flex justify-between items-end">
                    <div className="text-left">
                      <h2 className="text-2xl font-extrabold tracking-tight text-[#1A1A1A] uppercase">PRODUK UNGGULAN KAMI<span className="text-[#CCFF00] font-black">.</span></h2>
                      <p className="text-xs text-slate-500 mt-1">Pilihan vape mod & pod dengan ulasan terbaik dari komunitas.</p>
                    </div>
                    <button 
                      onClick={() => setCustomerTab("shop")}
                      className="text-xs font-bold text-[#1A1A1A] hover:text-[#CCFF00] flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      Lihat Semua <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                    {products.slice(0, 4).map((p) => (
                      <ProductCard key={p.id} product={p} onViewDetail={setSelectedProduct} />
                    ))}
                  </div>
                </section>

                {/* Value Props Section */}
                <section className="py-16">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                      <h2 className="text-2xl font-extrabold tracking-tight text-[#1A1A1A] uppercase">MENGAPA MEMILIH VAPEAN<span className="text-[#CCFF00] font-black">?</span></h2>
                      <p className="text-xs text-slate-500 mt-1">Kami menghadirkan pengalaman belanja e-commerce vape terbaik dengan standar mutu prima.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="text-left p-6 bento-card bg-white shadow-sm flex flex-col justify-between">
                        <div>
                          <div className="w-10 h-10 rounded-full bg-[#1A1A1A] text-[#CCFF00] flex items-center justify-center mb-4 border border-white/5 shadow-sm">
                            <ShieldCheck className="w-5 h-5" />
                          </div>
                          <h3 className="font-extrabold text-slate-900 text-sm">100% Produk Original</h3>
                          <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                            Seluruh device, pod, mod, liquid, dan suku cadang yang kami distribusikan dijamin 100% asli dari produsen utama dengan sistem verifikasi kode QR resmi.
                          </p>
                        </div>
                      </div>

                      <div className="text-left p-6 bento-card bg-white shadow-sm flex flex-col justify-between">
                        <div>
                          <div className="w-10 h-10 rounded-full bg-[#1A1A1A] text-[#CCFF00] flex items-center justify-center mb-4 border border-white/5 shadow-sm">
                            <RefreshCw className="w-5 h-5" />
                          </div>
                          <h3 className="font-extrabold text-slate-900 text-sm">Sistem Dropship Instan</h3>
                          <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                            Kami terintegrasi langsung dengan supplier terverifikasi sehingga pesanan Anda langsung diproses dan dikirim secepatnya tanpa penundaan waktu.
                          </p>
                        </div>
                      </div>

                      <div className="text-left p-6 bento-card bg-white shadow-sm flex flex-col justify-between">
                        <div>
                          <div className="w-10 h-10 rounded-full bg-[#1A1A1A] text-[#CCFF00] flex items-center justify-center mb-4 border border-white/5 shadow-sm">
                            <MessageSquare className="w-5 h-5" />
                          </div>
                          <h3 className="font-extrabold text-slate-900 text-sm">Verifikasi Cepat via WA</h3>
                          <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                            Tidak perlu repot daftar akun ribet. Lakukan checkout, bayar via QRIS, dan klik verifikasi pembayaran via integrasi teks WhatsApp otomatis sekali klik.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Verified Customer Reviews Grid */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                  <div className="text-left">
                    <h2 className="text-2xl font-extrabold tracking-tight text-[#1A1A1A] uppercase">Ulasan Pengguna Kami<span className="text-[#CCFF00] font-black">.</span></h2>
                    <p className="text-xs text-slate-500 mt-1">Semua ulasan dikonfirmasi langsung dari pembeli terverifikasi.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {reviews.filter(r => r.status === "APPROVED").slice(0, 3).map((review) => (
                      <div key={review.id} className="bento-card bg-white p-6 text-left flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex text-amber-400">
                            {[...Array(review.rating)].map((_, idx) => (
                              <Star key={idx} className="w-4 h-4 fill-amber-400" />
                            ))}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed font-medium">"{review.comment}"</p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-50 flex justify-between items-center text-[10px]">
                          <span className="font-bold text-[#1A1A1A]">{review.customerName}</span>
                          <span className="text-slate-400 font-mono">Verifikasi OK</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                 {/* FAQ section */}
                <section className="max-w-4xl mx-auto px-6 text-left space-y-6">
                  <h2 className="text-2xl font-extrabold text-[#1A1A1A] tracking-tight text-center uppercase">Frequently Asked Questions</h2>
                  <div className="space-y-4">
                    {[
                      { q: "Apakah seluruh device memiliki garansi resmi?", a: "Ya! Seluruh device pod dan mod yang dibeli di Vapean memiliki garansi toko & distributor selama 6 bulan sejak tanggal pembelian." },
                      { q: "Bagaimana cara kerja sistem Dropship Vapean?", a: "Vapean terhubung ke gudang supplier mitra di seluruh Indonesia. Ketika Anda membeli, admin memesankan ke supplier secara otomatis, lalu supplier mengirimkan paket langsung atas nama Vapean ke alamat Anda." },
                      { q: "Mengapa menggunakan QRIS statis dan verifikasi WhatsApp?", a: "Sistem QRIS Statis Merchant menekan biaya transaksi tambahan untuk menjaga harga device tetap murah, sementara verifikasi WhatsApp memudahkan owner memproses pengiriman dropship seketika." }
                    ].map((item, idx) => (
                      <div key={idx} className="p-5 bg-white bento-card">
                        <h4 className="font-extrabold text-xs text-[#1A1A1A]">{item.q}</h4>
                        <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">{item.a}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Newsletter & Footer components */}
                <Newsletter />
                <Footer setActiveTab={setCustomerTab} />

              </div>
            )}

            {customerTab === "shop" && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  
                  {/* Shop Filters Sidebar */}
                  <div className="space-y-6 text-left bg-white p-5 bento-card h-fit">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <h3 className="font-extrabold text-sm text-[#1A1A1A] flex items-center gap-1.5 uppercase tracking-wide">
                        <Filter className="w-4 h-4 text-[#CCFF00]" />
                        Filter & Cari
                      </h3>
                      <button 
                        onClick={() => useVapeStore.getState().resetFilters()}
                        className="text-[10px] font-bold text-[#1A1A1A] hover:text-[#CCFF00] cursor-pointer"
                      >
                        Reset Filter
                      </button>
                    </div>

                    {/* Search bar input */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
                      <input
                        type="text"
                        value={filters.search}
                        onChange={(e) => useVapeStore.getState().setFilter("search", e.target.value)}
                        placeholder="Cari vape, liquid, coils..."
                        className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]"
                      />
                    </div>

                    {/* Categories Filter */}
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Kategori</span>
                      <div className="space-y-1">
                        <button
                          onClick={() => useVapeStore.getState().setFilter("category", "")}
                          className={`w-full text-left px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                            !filters.category ? "bg-[#1A1A1A] text-white" : "text-slate-600 hover:bg-[#F5F5F7] hover:text-[#1A1A1A]"
                          }`}
                        >
                          Semua Kategori
                        </button>
                        {categories.map((c) => (
                          <button
                            key={c.id}
                            onClick={() => useVapeStore.getState().setFilter("category", c.slug)}
                            className={`w-full text-left px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                              filters.category === c.slug ? "bg-[#1A1A1A] text-white" : "text-slate-600 hover:bg-[#F5F5F7] hover:text-[#1A1A1A]"
                            }`}
                          >
                            {c.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Brands Filter */}
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Brand Resmi</span>
                      <div className="space-y-1">
                        <button
                          onClick={() => useVapeStore.getState().setFilter("brand", "")}
                          className={`w-full text-left px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                            !filters.brand ? "bg-[#1A1A1A] text-white" : "text-slate-600 hover:bg-[#F5F5F7] hover:text-[#1A1A1A]"
                          }`}
                        >
                          Semua Brand
                        </button>
                        {brands.map((b) => (
                          <button
                            key={b.id}
                            onClick={() => useVapeStore.getState().setFilter("brand", b.slug)}
                            className={`w-full text-left px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                              filters.brand === b.slug ? "bg-[#1A1A1A] text-white" : "text-slate-600 hover:bg-[#F5F5F7] hover:text-[#1A1A1A]"
                            }`}
                          >
                            {b.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Sort */}
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Urutkan</span>
                      <select
                        value={filters.sort}
                        onChange={(e) => useVapeStore.getState().setFilter("sort", e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 px-3 text-xs text-slate-700 focus:outline-none"
                      >
                        <option value="newest">Terbaru</option>
                        <option value="price_asc">Harga Terendah</option>
                        <option value="price_desc">Harga Tertinggi</option>
                        <option value="rating">Ulasan Tertinggi</option>
                      </select>
                    </div>

                  </div>

                  {/* Products Grid Output */}
                  <div className="lg:col-span-3 space-y-6">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-400 font-semibold text-left">
                        Menampilkan {products.length} produk pilihan
                      </span>
                    </div>

                    {loading ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                          <div key={i} className="animate-pulse bg-white bento-card h-80" />
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                        {products.map((p) => (
                          <ProductCard key={p.id} product={p} onViewDetail={setSelectedProduct} />
                        ))}
                        {products.length === 0 && (
                          <div className="col-span-full bg-white p-16 bento-card text-center text-slate-400 font-semibold">
                            Maaf, produk tidak ditemukan dengan kriteria filter tersebut.
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              </div>
            )}

            {customerTab === "brand" && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left space-y-8">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#1A1A1A] uppercase">Brand Resmi Kami<span className="text-[#CCFF00]">.</span></h1>
                  <p className="text-xs text-slate-500 mt-1">Kami bermitra langsung dengan produsen utama vape internasional untuk jaminan produk asli.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {brands.map((b) => (
                    <div 
                      key={b.id} 
                      onClick={() => {
                        useVapeStore.getState().setFilter("brand", b.slug);
                        setCustomerTab("shop");
                      }}
                      className="p-6 bg-white bento-card cursor-pointer group flex flex-col gap-4"
                    >
                      <div className="h-16 w-16 rounded-xl bg-slate-50 overflow-hidden flex items-center justify-center border border-slate-100 group-hover:scale-105 transition-transform">
                        <img src={b.logoUrl || undefined} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-[#1A1A1A] group-hover:text-[#CCFF00] transition-colors">{b.name}</h3>
                        <p className="text-[11px] text-slate-400 mt-1 leading-normal line-clamp-2">{b.description || "Authorized Vape Partner."}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {customerTab === "promo" && (
              <div className="max-w-5xl mx-auto px-6 py-12 text-left space-y-8">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#1A1A1A] uppercase">Voucher Diskon & Promo<span className="text-[#CCFF00]">.</span></h1>
                  <p className="text-xs text-slate-500 mt-1">Gunakan kode voucher di bawah ini pada halaman keranjang belanja untuk mengklaim penawaran khusus Anda.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {promotions.map((p) => (
                    <div 
                      key={p.id} 
                      className="bento-card p-6 bg-white flex flex-col justify-between h-44 relative overflow-hidden border-l-4 border-l-[#CCFF00]"
                    >
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 block">KODE VOUCHER</span>
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-black font-mono text-slate-950 tracking-tight">{p.code}</span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(p.code);
                              alert(`Kode voucher ${p.code} disalin!`);
                            }}
                            className="text-[10px] font-bold text-[#1A1A1A] hover:text-[#CCFF00] flex items-center gap-1 bg-[#F5F5F7] hover:bg-[#1A1A1A] px-2 py-1 rounded transition-colors"
                          >
                            <Copy className="w-3 h-3" /> Copy
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 font-semibold line-clamp-2 mt-1">{p.description}</p>
                      </div>

                      <div className="text-[10px] text-slate-400 font-semibold border-t border-slate-50 pt-2 flex justify-between">
                        <span>Min. Transaksi: Rp{(p.minTransaction || 0).toLocaleString("id-ID")}</span>
                        <span>Berlaku s.d. {p.expiryDate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {customerTab === "contact" && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <div className="space-y-6">
                    <div>
                      <h1 className="text-2xl font-extrabold tracking-tight text-[#1A1A1A] uppercase">Hubungi Vapean<span className="text-[#CCFF00]">.</span></h1>
                      <p className="text-xs text-slate-500 mt-1">Ada pertanyaan tentang produk original, garansi toko, atau status pengiriman dropship? Tim kami siap melayani Anda.</p>
                    </div>

                    <div className="space-y-4 text-xs text-slate-600">
                      <div className="bento-card flex items-start gap-3 p-4 bg-white">
                        <MapPin className="w-5 h-5 text-[#CCFF00] bg-[#1A1A1A] p-1 rounded-full flex-shrink-0" />
                        <div className="space-y-1">
                          <span className="font-extrabold text-slate-800">Alamat Galeri Kami</span>
                          <p className="leading-relaxed text-slate-500">{settings?.address}</p>
                        </div>
                      </div>

                      <div className="bento-card flex items-start gap-3 p-4 bg-white">
                        <Mail className="w-5 h-5 text-[#CCFF00] bg-[#1A1A1A] p-1 rounded-full flex-shrink-0" />
                        <div className="space-y-1">
                          <span className="font-extrabold text-slate-800">Email Resmi</span>
                          <p className="leading-relaxed text-slate-500">{settings?.email}</p>
                        </div>
                      </div>

                      <div className="bento-card flex items-start gap-3 p-4 bg-white">
                        <Clock className="w-5 h-5 text-[#CCFF00] bg-[#1A1A1A] p-1 rounded-full flex-shrink-0" />
                        <div className="space-y-1">
                          <span className="font-extrabold text-slate-800">Jam Operasional</span>
                          <p className="leading-relaxed text-slate-500">{settings?.operationalHours}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 bento-card space-y-4">
                    <h3 className="font-extrabold text-sm text-[#1A1A1A]">Kirim Masukan</h3>
                    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); alert("Masukan Anda berhasil dikirim!"); }}>
                      <div className="grid grid-cols-2 gap-3">
                        <input type="text" placeholder="Nama Lengkap" required className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                        <input type="email" placeholder="Email" required className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                      </div>
                      <input type="text" placeholder="Judul Pertanyaan" required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                      <textarea placeholder="Tuliskan detail pertanyaan atau masukan Anda di sini..." required rows={4} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                      <button type="submit" className="w-full bg-[#1A1A1A] hover:bg-[#CCFF00] hover:text-[#1A1A1A] text-white font-extrabold text-xs py-3 rounded-xl transition-all cursor-pointer">
                        Kirim Sekarang
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}

          </main>

        </div>
      ) : (
        // -----------------------------------------------------------------
        // WEBSITE ADMIN PANEL (admin.vapean.id)
        // -----------------------------------------------------------------
        <div className="flex-1 flex bg-slate-100">
          
          <AdminSidebar activeTab={adminTab} setActiveTab={setAdminTab} />

          <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto max-h-screen">
            
            {/* Quick Admin Header Indicator */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-200">
              <div className="text-left">
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400 block">Satu Database Terkoneksi</span>
                <span className="text-xs font-black text-slate-800">MUTASI DATABASE: AKTIF (PostgreSQL Emulator)</span>
              </div>
              <button 
                onClick={() => setDomain("customer")}
                className="px-3 py-1.5 bg-slate-900 text-white hover:bg-slate-800 transition-colors text-xs font-bold rounded-lg cursor-pointer"
              >
                Kembali ke Customer Shop
              </button>
            </div>

            {/* Render Active Admin Tab */}
            {adminTab === "dashboard" && <DashboardStatsPanel />}

            {adminTab === "verification" && <AdminVerificationView />}

            {adminTab === "orders" && <AdminOrdersView />}

            {adminTab === "products" && (
              <div className="space-y-6 text-left">
                <div className="flex justify-between items-center bg-white p-5 bento-card">
                  <div>
                    <h1 className="text-xl font-extrabold text-[#1A1A1A] tracking-tight uppercase">Katalog Produk<span className="text-[#CCFF00]">.</span></h1>
                    <p className="text-xs text-slate-500 mt-1">Ubah stok, kelola harga jual, harga modal, diskon, dan status produk Vapean.</p>
                  </div>
                  <button
                    onClick={() => {
                      setEditingProduct(null);
                      // Clear forms
                      setPName("");
                      setPSKU("");
                      setPCostPrice("");
                      setPPrice("");
                      setPDiscountPercent("");
                      setPDescription("");
                      setPStock("");
                      setPImageUrl("");
                      setPFeatured(false);
                      setShowProductForm(true);
                    }}
                    className="flex items-center gap-1.5 bg-[#1A1A1A] hover:bg-black text-[#CCFF00] font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    <Plus className="w-4.5 h-4.5" />
                    Tambah Produk
                  </button>
                </div>

                {/* Product form overlay / drawer */}
                {showProductForm && (
                  <div className="bg-white p-6 bento-card space-y-4">
                    <h3 className="font-extrabold text-sm text-[#1A1A1A]">
                      {editingProduct ? `Edit Produk: ${editingProduct.name}` : "Tambah Produk Baru"}
                    </h3>
                    <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Nama Produk</label>
                          <input type="text" required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Contoh: Oxva Xlim Pro Kit" className="bg-slate-50 border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">SKU Code</label>
                          <input type="text" value={pSKU} onChange={(e) => setPSKU(e.target.value)} placeholder="Contoh: VPN-XLIM-01" className="bg-slate-50 border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Brand</label>
                            <select value={pBrandId} onChange={(e) => setPBrandId(e.target.value)} required className="bg-slate-50 border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]">
                              <option value="">Pilih Brand</option>
                              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Kategori</label>
                            <select value={pCategoryId} onChange={(e) => setPCategoryId(e.target.value)} required className="bg-slate-50 border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]">
                              <option value="">Pilih Kategori</option>
                              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Harga Modal</label>
                            <input type="number" required value={pCostPrice} onChange={(e) => setPCostPrice(e.target.value)} placeholder="Modal" className="bg-slate-50 border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Harga Jual</label>
                            <input type="number" required value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="Jual" className="bg-slate-50 border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase">Diskon (%)</label>
                            <input type="number" value={pDiscountPercent} onChange={(e) => setPDiscountPercent(e.target.value)} placeholder="Contoh: 10" className="bg-slate-50 border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Image URL</label>
                          <input type="text" value={pImageUrl} onChange={(e) => setPImageUrl(e.target.value)} placeholder="https://..." className="bg-slate-50 border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Stok Gudang</label>
                          <input type="number" required value={pStock} onChange={(e) => setPStock(e.target.value)} placeholder="Contoh: 50" className="bg-slate-50 border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase">Deskripsi Produk</label>
                          <textarea rows={3} required value={pDescription} onChange={(e) => setPDescription(e.target.value)} placeholder="Detail penjelasan spesifikasi device atau rasa liquid..." className="bg-slate-50 border border-slate-250 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <input type="checkbox" id="pFeatured" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} className="rounded text-[#CCFF00] bg-[#1A1A1A] focus:ring-0" />
                          <label htmlFor="pFeatured" className="text-xs font-bold text-slate-700">Tampilkan sebagai Produk Unggulan (Featured)</label>
                        </div>
                      </div>

                      <div className="col-span-full flex gap-3 pt-4 border-t border-slate-100">
                        <button type="submit" className="bg-[#CCFF00] hover:bg-[#b5e600] text-[#1A1A1A] font-black text-xs px-6 py-2.5 rounded-xl cursor-pointer">
                          Simpan Produk
                        </button>
                        <button type="button" onClick={() => { setShowProductForm(false); setEditingProduct(null); }} className="bg-slate-100 text-slate-600 text-xs font-bold px-6 py-2.5 rounded-xl cursor-pointer">
                          Batal
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Table of Products */}
                <div className="bg-white bento-card overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                        <th className="p-3.5 pl-5">Produk</th>
                        <th className="p-3.5">SKU / Brand</th>
                        <th className="p-3.5">Kategori</th>
                        <th className="p-3.5">Harga Modal</th>
                        <th className="p-3.5">Harga Jual</th>
                        <th className="p-3.5">Stok</th>
                        <th className="p-3.5 pr-5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {products.map((p) => (
                        <tr key={p.id} className="text-xs hover:bg-slate-50/50">
                          <td className="p-3.5 pl-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded border border-slate-100 overflow-hidden bg-slate-50 flex-shrink-0">
                                <img src={p.images[0] || undefined} alt="" className="w-full h-full object-cover" />
                              </div>
                              <span className="font-extrabold text-slate-900">{p.name}</span>
                            </div>
                          </td>
                          <td className="p-3.5">
                            <div className="flex flex-col">
                              <span className="font-mono font-bold text-slate-750">{p.sku}</span>
                              <span className="text-[10px] text-slate-400">{p.brandName}</span>
                            </div>
                          </td>
                          <td className="p-3.5 font-bold text-slate-600">{p.categoryName}</td>
                          <td className="p-3.5 font-mono font-semibold text-slate-500">Rp{p.costPrice.toLocaleString("id-ID")}</td>
                          <td className="p-3.5 font-sans font-extrabold text-slate-900">
                            {p.discountPrice ? (
                              <div className="flex flex-col">
                                <span className="text-slate-900">Rp{p.discountPrice.toLocaleString("id-ID")}</span>
                                <span className="text-[9px] text-red-500 line-through">Rp{p.price.toLocaleString("id-ID")}</span>
                              </div>
                            ) : (
                              <span>Rp{p.price.toLocaleString("id-ID")}</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            <span className={`font-black text-xs ${p.stock <= 5 ? "text-red-600 animate-pulse" : "text-slate-800"}`}>
                              {p.stock} Item
                            </span>
                          </td>
                          <td className="p-3.5 pr-5 text-right space-x-1.5">
                            <button onClick={() => handleEditProductClick(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Edit">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteProductClick(p.id)} className="p-1.5 text-red-600 hover:bg-rose-50 rounded" title="Delete">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === "brands" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div className="bg-white p-5 bento-card h-fit space-y-4">
                  <h3 className="font-extrabold text-sm text-[#1A1A1A]">Tambah Brand Baru</h3>
                  <form onSubmit={handleAddBrandSubmit} className="space-y-3">
                    <input type="text" placeholder="Nama Brand (Contoh: Lost Vape)" required value={newBrandName} onChange={(e) => setNewBrandName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                    <textarea placeholder="Deskripsi ringkas brand resmi..." rows={3} value={newBrandDesc} onChange={(e) => setNewBrandDesc(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                    <button type="submit" className="w-full bg-[#1A1A1A] hover:bg-[#CCFF00] hover:text-[#1A1A1A] text-white font-extrabold text-xs py-2.5 rounded-lg transition-colors cursor-pointer">
                      Simpan Brand
                    </button>
                  </form>
                </div>

                <div className="md:col-span-2 bg-white bento-card overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                        <th className="p-3.5 pl-5">Nama Brand</th>
                        <th className="p-3.5">Slug</th>
                        <th className="p-3.5">Deskripsi</th>
                        <th className="p-3.5 text-right pr-5">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {brands.map(b => (
                        <tr key={b.id} className="hover:bg-slate-50/50">
                          <td className="p-3.5 pl-5 font-bold text-slate-900">{b.name}</td>
                          <td className="p-3.5 font-mono text-slate-400">{b.slug}</td>
                          <td className="p-3.5 text-slate-500 line-clamp-1 max-w-[200px]">{b.description || "-"}</td>
                          <td className="p-3.5 text-right pr-5">
                            <button onClick={async () => { if(confirm(`Hapus brand ${b.name}?`)) await deleteBrand(b.id); }} className="text-red-500 hover:underline">
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === "categories" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div className="bg-white p-5 bento-card h-fit space-y-4">
                  <h3 className="font-extrabold text-sm text-[#1A1A1A]">Tambah Kategori Baru</h3>
                  <form onSubmit={handleAddCatSubmit} className="space-y-3">
                    <input type="text" placeholder="Nama Kategori (Contoh: Saltnic E-Liquid)" required value={newCatName} onChange={(e) => setNewCatName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                    <textarea placeholder="Deskripsi ringkas kategori..." rows={3} value={newCatDesc} onChange={(e) => setNewCatDesc(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                    <button type="submit" className="w-full bg-[#1A1A1A] hover:bg-[#CCFF00] hover:text-[#1A1A1A] text-white font-extrabold text-xs py-2.5 rounded-lg transition-colors cursor-pointer">
                      Simpan Kategori
                    </button>
                  </form>
                </div>

                <div className="md:col-span-2 bg-white bento-card overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                        <th className="p-3.5 pl-5">Nama Kategori</th>
                        <th className="p-3.5">Slug</th>
                        <th className="p-3.5">Deskripsi</th>
                        <th className="p-3.5 text-right pr-5">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {categories.map(c => (
                        <tr key={c.id} className="hover:bg-slate-50/50">
                          <td className="p-3.5 pl-5 font-bold text-slate-900">{c.name}</td>
                          <td className="p-3.5 font-mono text-slate-400">{c.slug}</td>
                          <td className="p-3.5 text-slate-500 line-clamp-1 max-w-[200px]">{c.description || "-"}</td>
                          <td className="p-3.5 text-right pr-5">
                            <button onClick={async () => { if(confirm(`Hapus kategori ${c.name}?`)) await deleteCategory(c.id); }} className="text-red-500 hover:underline">
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === "promos" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div className="bg-white p-5 bento-card h-fit space-y-4">
                  <h3 className="font-extrabold text-sm text-[#1A1A1A]">Buat Voucher Baru</h3>
                  <form onSubmit={handleAddPromoSubmit} className="space-y-3">
                    <input type="text" placeholder="KODE VOUCHER (Contoh: VAPEANVIP)" required value={newPromoCode} onChange={(e) => setNewPromoCode(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 uppercase focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                    
                    <div className="grid grid-cols-2 gap-2">
                      <select value={newPromoType} onChange={(e) => setNewPromoType(e.target.value as any)} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]">
                        <option value="PERCENT">Persen (%)</option>
                        <option value="FIXED">Nominal (Rp)</option>
                      </select>
                      <input type="number" placeholder="Nilai Diskon" required value={newPromoVal} onChange={(e) => setNewPromoVal(e.target.value)} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                    </div>

                    <input type="number" placeholder="Minimal Transaksi (Rp)" value={newPromoMinTx} onChange={(e) => setNewPromoMinTx(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                    <textarea placeholder="Deskripsi voucher promo..." rows={2} value={newPromoDesc} onChange={(e) => setNewPromoDesc(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                    
                    <button type="submit" className="w-full bg-[#1A1A1A] hover:bg-[#CCFF00] hover:text-[#1A1A1A] text-white font-extrabold text-xs py-2.5 rounded-lg transition-colors cursor-pointer">
                      Buat Voucher
                    </button>
                  </form>
                </div>

                <div className="md:col-span-2 bg-white bento-card overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                        <th className="p-3.5 pl-5">Kode Voucher</th>
                        <th className="p-3.5">Nilai Diskon</th>
                        <th className="p-3.5">Min. Belanja</th>
                        <th className="p-3.5">Deskripsi</th>
                        <th className="p-3.5 text-right pr-5">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {promotions.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50/50">
                          <td className="p-3.5 pl-5 font-mono font-black text-slate-900">{p.code}</td>
                          <td className="p-3.5 font-bold text-slate-800">
                            {p.discountType === "PERCENT" ? `${p.discountValue}%` : `Rp${p.discountValue.toLocaleString("id-ID")}`}
                          </td>
                          <td className="p-3.5 text-slate-500">Rp{(p.minTransaction || 0).toLocaleString("id-ID")}</td>
                          <td className="p-3.5 text-slate-500 line-clamp-1 max-w-[200px]">{p.description}</td>
                          <td className="p-3.5 text-right pr-5">
                            <button onClick={async () => { if(confirm(`Hapus voucher ${p.code}?`)) await deletePromo(p.id); }} className="text-red-500 hover:underline">
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === "reviews" && (
              <div className="space-y-4 text-left">
                <div className="bg-white p-6 bento-card">
                  <h1 className="text-xl font-extrabold text-[#1A1A1A] tracking-tight uppercase">Verifikasi Ulasan Customer<span className="text-[#CCFF00]">.</span></h1>
                  <p className="text-xs text-slate-500 mt-1">Setujui ulasan masuk agar dipublikasikan secara transparan ke halaman depan customer.</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {reviews.map(rev => (
                    <div key={rev.id} className="bg-white p-5 bento-card flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-l-4 border-l-[#CCFF00]">
                      <div className="space-y-2 text-left">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-950 text-xs">{rev.customerName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{new Date(rev.createdAt).toLocaleDateString("id-ID")}</span>
                          <span className={`text-[8px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                            rev.status === "APPROVED" ? "bg-emerald-100 text-emerald-850" : "bg-amber-105 text-amber-850"
                          }`}>
                            {rev.status}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Produk: {rev.productName}</span>
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-amber-450" : "text-slate-200"}`} />)}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed font-semibold">"{rev.comment}"</p>
                      </div>

                      <div className="flex gap-2 w-full sm:w-auto">
                        {rev.status === "PENDING" && (
                          <button 
                            onClick={async () => { await approveReview(rev.id); alert("Ulasan berhasil disetujui!"); }}
                            className="flex-1 sm:flex-none px-4 py-2 bg-[#CCFF00] hover:bg-[#b5e600] text-[#1A1A1A] text-xs font-black rounded-xl transition-colors cursor-pointer"
                          >
                            Setujui
                          </button>
                        )}
                        <button 
                          onClick={async () => { if(confirm("Hapus ulasan ini?")) await deleteReview(rev.id); }}
                          className="flex-1 sm:flex-none px-4 py-2 bg-[#1A1A1A] hover:bg-rose-600 hover:text-white text-slate-300 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                  {reviews.length === 0 && (
                    <div className="bg-white p-12 bento-card text-center text-slate-400 font-semibold">
                      Belum ada ulasan yang masuk.
                    </div>
                  )}
                </div>
              </div>
            )}

            {adminTab === "qris" && (
              <div className="space-y-6 text-left animate-fadeIn">
                {/* Store Status Card */}
                <div className={`p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  settings?.qrisCodeUrlUrl 
                    ? "bg-emerald-50 border-emerald-100 text-emerald-800" 
                    : "bg-rose-50 border-rose-100 text-rose-800 animate-pulse"
                }`}>
                  <div className="space-y-1">
                    <h2 className="font-extrabold text-sm tracking-tight uppercase flex items-center gap-2">
                      {settings?.qrisCodeUrlUrl ? (
                        <>
                          <Check className="w-5 h-5 text-emerald-500" />
                          WEB BEROPERASI NORMAL
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-5 h-5 text-rose-500" />
                          WEB SEDANG DALAM PERBAIKAN
                        </>
                      )}
                    </h2>
                    <p className="text-xs opacity-90 font-medium">
                      {settings?.qrisCodeUrlUrl 
                        ? `QRIS pembayaran statis aktif atas nama: ${settings.qrisMerchantName || 'Vapean Verified Merchant'}`
                        : "Website dalam keadaan tidak beroperasi (maintenance mode) karena QRIS pembayaran belum dimasukkan."
                      }
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  {/* Left Column: Upload New QRIS */}
                  <div className="bg-white p-6 bento-card space-y-6">
                    <div>
                      <h3 className="font-extrabold text-slate-900 tracking-tight uppercase text-sm">Upload QRIS Pembayaran Baru</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">Sistem menggunakan Google Vision AI untuk mendeteksi keaslian gambar QRIS merchant Anda.</p>
                    </div>

                    <div className="space-y-4 text-xs font-bold text-slate-700">
                      {/* Drag and Drop File Input Area */}
                      <div className="flex flex-col gap-1.5">
                        <label className="uppercase tracking-wide text-slate-400 text-[10px]">Pilih File Gambar QRIS</label>
                        <div className="border-2 border-dashed border-slate-200 hover:border-[#CCFF00] rounded-2xl p-6 transition-colors text-center bg-slate-50 relative group cursor-pointer">
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleQrisFileChange}
                            className="absolute inset-0 opacity-0 cursor-pointer" 
                          />
                          <div className="space-y-2 pointer-events-none">
                            <Plus className="w-8 h-8 text-slate-400 mx-auto group-hover:text-[#CCFF00] transition-colors" />
                            <p className="text-slate-600">Seret file ke sini atau klik untuk mencari gambar</p>
                            <p className="text-[10px] text-slate-400 font-normal">Mendukung file JPG, PNG, WebP up to 10MB</p>
                          </div>
                        </div>
                      </div>

                      {/* Manual QRIS Payload String (Tag 59, standard) */}
                      <div className="flex flex-col gap-1.5">
                        <label className="uppercase tracking-wide text-slate-400 text-[10px]">Manual QRIS String (Opsional)</label>
                        <input 
                          type="text" 
                          value={qrisInputString} 
                          onChange={(e) => {
                            setQrisInputString(e.target.value);
                            setValidationResult(null);
                          }}
                          placeholder="Contoh: 00020101021151440014ID111111111111..." 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 font-mono focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" 
                        />
                        <span className="text-[10px] text-slate-400 font-normal">Penting: Admin bisa menyalin payload data mentah QRIS (biasanya diawali dengan 000201) di sini agar customer juga bisa langsung menyalin kode bayar instan di HP.</span>
                      </div>

                      {/* Preview Temp Uploaded QRIS */}
                      {qrisImageFileBase64 && (
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
                          <div className="w-20 h-20 bg-white border border-slate-150 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center p-1">
                            <img src={qrisImageFileBase64} alt="Pratinjau" className="w-full h-full object-contain" />
                          </div>
                          <div className="space-y-1">
                            <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full inline-block">File Terbaca</span>
                            <p className="text-xs text-slate-800 font-extrabold">QRIS_Upload_Temp.png</p>
                            <button 
                              onClick={() => {
                                setQrisImageFileBase64("");
                                setValidationResult(null);
                              }} 
                              className="text-[10px] text-red-500 hover:underline font-bold"
                            >
                              Hapus File
                            </button>
                          </div>
                        </div>
                      )}

                      {/* AI Verification Callout Button */}
                      <button 
                        type="button"
                        disabled={aiVerifying || (!qrisImageFileBase64 && !qrisInputString)}
                        onClick={handleVerifyQrisAI}
                        className="w-full bg-[#1A1A1A] hover:bg-[#CCFF00] hover:text-[#1A1A1A] text-white font-black text-xs py-3 rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {aiVerifying ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            GOOGLE VISION AI SEDANG MENGANALISIS...
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4" />
                            VERIFIKASI QRIS DENGAN GOOGLE VISION AI
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Right Column: AI Check Output & Final Save */}
                  <div className="space-y-6">
                    {/* Current Configured Static QRIS card */}
                    <div className="bg-white p-6 bento-card space-y-4">
                      <h3 className="font-extrabold text-slate-900 tracking-tight uppercase text-sm">QRIS Statis Aktif Saat Ini</h3>
                      
                      {settings?.qrisCodeUrlUrl ? (
                        <div className="space-y-4 text-center">
                          <div className="w-44 h-44 bg-slate-50 border border-slate-150 rounded-2xl mx-auto p-3 flex items-center justify-center shadow-sm">
                            <img src={settings.qrisCodeUrlUrl} alt="Active QRIS" className="w-full h-full object-contain" />
                          </div>
                          <div className="text-left bg-slate-50 p-4 rounded-xl space-y-1">
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Nama Merchant Terverifikasi</p>
                            <p className="text-xs font-extrabold text-slate-900 uppercase tracking-tight">{settings.qrisMerchantName || "Vapean Vape Store"}</p>
                            {settings.qrisString && (
                              <div className="pt-2">
                                <p className="text-[10px] text-slate-400 font-bold uppercase">String Payload QRIS</p>
                                <p className="text-[9px] font-mono text-slate-500 break-all bg-white p-1.5 border border-slate-150 rounded mt-1 line-clamp-2">{settings.qrisString}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-150 text-slate-400 font-bold text-xs space-y-2">
                          <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto animate-bounce" />
                          <p>Belum ada QRIS statis yang terkonfigurasi.</p>
                          <p className="font-normal text-[10px] text-slate-400 max-w-[250px] mx-auto">Web dalam keadaan Maintenance hingga Anda mengupload QRIS valid di sebelah kiri.</p>
                        </div>
                      )}
                    </div>

                    {/* AI Validation Results Card */}
                    {validationResult && (
                      <div className={`p-6 rounded-2xl border space-y-4 text-left ${
                        validationResult.isValid 
                          ? "bg-emerald-50 border-emerald-100 text-emerald-900" 
                          : "bg-rose-50 border-rose-100 text-rose-900"
                      }`}>
                        <div className="flex items-center gap-2">
                          {validationResult.isValid ? (
                            <Check className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <AlertTriangle className="w-5 h-5 text-rose-600" />
                          )}
                          <span className="font-black text-xs uppercase tracking-wider">Hasil Analisis Google Vision AI</span>
                        </div>

                        <div className="space-y-2">
                          <p className="text-xs leading-relaxed font-semibold">{validationResult.message}</p>
                          
                          {validationResult.isValid && validationResult.merchantName && (
                            <div className="bg-white/80 p-3 rounded-xl border border-emerald-100 space-y-1">
                              <span className="text-[9px] text-slate-400 font-bold uppercase">Nama Merchant Hasil OCR/Vision AI:</span>
                              <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{validationResult.merchantName}</p>
                            </div>
                          )}
                        </div>

                        {validationResult.isValid && (
                          <button
                            type="button"
                            onClick={handleSaveVerifiedQris}
                            className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer text-center uppercase"
                          >
                            Terapkan & Simpan QRIS Ini
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {adminTab === "settings" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left items-start">
                {/* Left: General Settings */}
                <div className="bg-white p-6 bento-card space-y-6">
                  <div>
                    <h1 className="text-xl font-extrabold text-[#1A1A1A] tracking-tight uppercase">Pengaturan Website & Admin WA<span className="text-[#CCFF00]">.</span></h1>
                    <p className="text-xs text-slate-500 mt-1">Ubah identitas toko dan nomor WhatsApp penerima verifikasi transaksi mutasi QRIS.</p>
                  </div>

                  <form onSubmit={handleUpdateSettingsSubmit} className="space-y-4 text-xs font-bold text-slate-700">
                    <div className="flex flex-col gap-1.5">
                      <label className="uppercase tracking-wide text-slate-400 text-[10px]">Nama Website</label>
                      <input type="text" required value={editWebName} onChange={(e) => setEditWebName(e.target.value)} className="w-full bg-slate-50 border border-slate-250 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="uppercase tracking-wide text-slate-400 text-[10px]">Nomor WhatsApp Admin (Kode Negara, Tanpa Tanda +)</label>
                      <input type="text" required value={editWaNum} onChange={(e) => setEditWaNum(e.target.value)} placeholder="Contoh: 6281234567890" className="w-full bg-slate-50 border border-slate-250 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                      <span className="text-[10px] text-slate-400 font-normal">Penting: Gunakan format lengkap kode negara tanpa '+' atau spasi untuk kelancaran callback WhatsApp.</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="uppercase tracking-wide text-slate-400 text-[10px]">Email Support</label>
                        <input type="email" required value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className="w-full bg-slate-50 border border-slate-250 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="uppercase tracking-wide text-slate-400 text-[10px]">Jam Operasional (Teks di Footer)</label>
                        <input type="text" required value={editHours} onChange={(e) => setEditHours(e.target.value)} className="w-full bg-slate-50 border border-slate-250 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div className="flex flex-col gap-1.5">
                        <label className="uppercase tracking-wide text-slate-400 text-[10px]">Jam Buka Sistem (WIB)</label>
                        <select 
                          value={editOpenHour} 
                          onChange={(e) => setEditOpenHour(Number(e.target.value))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00] font-bold cursor-pointer"
                        >
                          {Array.from({ length: 24 }).map((_, i) => (
                            <option key={i} value={i}>
                              {String(i).padStart(2, '0')}:00
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="uppercase tracking-wide text-slate-400 text-[10px]">Jam Tutup Sistem (WIB)</label>
                        <select 
                          value={editCloseHour} 
                          onChange={(e) => setEditCloseHour(Number(e.target.value))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00] font-bold cursor-pointer"
                        >
                          {Array.from({ length: 24 }).map((_, i) => (
                            <option key={i} value={i}>
                              {String(i).padStart(2, '0')}:00
                            </option>
                          ))}
                        </select>
                      </div>
                      <span className="col-span-2 text-[10px] text-slate-400 font-normal leading-normal">
                        Sistem membatasi pesanan pelanggan di luar rentang waktu ini (Waktu Indonesia Barat / Asia Jakarta).
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="uppercase tracking-wide text-slate-400 text-[10px]">Alamat Fisik Galeri / Kantor Pusat</label>
                      <textarea rows={3} required value={editAddress} onChange={(e) => setEditAddress(e.target.value)} className="w-full bg-slate-50 border border-slate-250 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" />
                    </div>

                    <button type="submit" className="w-full bg-[#1A1A1A] hover:bg-[#CCFF00] hover:text-[#1A1A1A] text-white font-black text-xs py-3 rounded-xl transition-all shadow-md cursor-pointer">
                      Simpan Pengaturan
                    </button>
                  </form>
                </div>

                {/* Right: Admin User Management */}
                <div className="bg-white p-6 bento-card space-y-6">
                  <div>
                    <h1 className="text-xl font-extrabold text-[#1A1A1A] tracking-tight uppercase">Kelola Akun Admin<span className="text-[#CCFF00]">.</span></h1>
                    <p className="text-xs text-slate-500 mt-1">Tambah atau hapus hak akses masuk pengguna Admin dengan password format ADM-XXX.</p>
                  </div>

                  {/* Add New Admin Form */}
                  <form onSubmit={handleCreateAdminUserSubmit} className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs font-bold text-slate-700">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">Tambah Admin Baru</span>
                    
                    {adminUserError && (
                      <div className="bg-rose-50 border border-rose-100 text-rose-600 text-[10px] p-2.5 rounded-lg font-bold">
                        {adminUserError}
                      </div>
                    )}
                    {adminUserSuccess && (
                      <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 text-[10px] p-2.5 rounded-lg font-bold">
                        {adminUserSuccess}
                      </div>
                    )}

                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] uppercase tracking-wider text-slate-400">Username</label>
                      <input 
                        type="text" 
                        required 
                        value={newAdminUsername} 
                        onChange={(e) => setNewAdminUsername(e.target.value)} 
                        placeholder="Contoh: staff_admin" 
                        className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" 
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] uppercase tracking-wider text-slate-400">Password (Format: ADM-XXX, 2 Huruf 1 Angka)</label>
                      <input 
                        type="text" 
                        required 
                        value={newAdminPassword} 
                        onChange={(e) => setNewAdminPassword(e.target.value)} 
                        placeholder="Contoh: ADM-B2B" 
                        className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" 
                      />
                      <span className="text-[9px] text-slate-400 font-normal mt-0.5">Format password wajib diawali ADM- lalu diikuti 2 huruf & 1 angka (dalam urutan bebas). Contoh: ADM-A1A, ADM-BB7.</span>
                    </div>

                    <button type="submit" className="w-full bg-[#1A1A1A] hover:bg-[#CCFF00] hover:text-[#1A1A1A] text-white font-black text-xs py-2.5 rounded-lg transition-all shadow-sm cursor-pointer">
                      Tambah Admin
                    </button>
                  </form>

                  {/* List of current Admin Users */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block text-left">Daftar Admin Aktif ({adminUsers?.length || 0})</span>
                    <div className="divide-y divide-slate-100 border border-slate-150 rounded-xl overflow-hidden bg-white shadow-sm">
                      {adminUsers?.map((adm) => (
                        <div key={adm.username} className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition-colors">
                          <div className="flex flex-col text-left">
                            <span className="font-extrabold text-xs text-slate-900">{adm.username}</span>
                            <span className="font-mono text-[9px] text-slate-400 tracking-widest mt-0.5">Password: {adm.password}</span>
                          </div>
                          
                          <button 
                            type="button"
                            onClick={() => handleDeleteAdminUserClick(adm.username)}
                            className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-all cursor-pointer"
                            title="Hapus Hak Akses Admin"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      {(!adminUsers || adminUsers.length === 0) && (
                        <div className="p-4 text-center text-slate-400 text-xs font-semibold">
                          Tidak ada admin.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Supabase Cloud Database Center Panel */}
              <div className="bg-white p-6 bento-card space-y-6 text-left mt-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Database className="w-5 h-5 text-indigo-600" />
                      <h2 className="text-xl font-extrabold text-[#1A1A1A] tracking-tight uppercase">Supabase Database Center<span className="text-[#CCFF00]">.</span></h2>
                    </div>
                    <p className="text-xs text-slate-500">Gunakan Supabase Cloud PostgreSQL sebagai penyimpanan utama yang aman, andal, dan persisten.</p>
                  </div>

                  <div>
                    {loadingSupabaseStatus ? (
                      <div className="inline-flex items-center gap-2 bg-slate-100 text-slate-600 text-xs px-3.5 py-1.5 rounded-full font-bold">
                        <div className="w-3 h-3 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                        Memeriksa...
                      </div>
                    ) : supabaseStatus?.connected ? (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs px-3.5 py-1.5 rounded-full font-black border border-emerald-200 uppercase tracking-wider">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                        Aktif & Terhubung
                      </span>
                    ) : supabaseStatus?.configured ? (
                      <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-700 text-xs px-3.5 py-1.5 rounded-full font-black border border-rose-200 uppercase tracking-wider">
                        Butuh Konfigurasi SQL
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 text-xs px-3.5 py-1.5 rounded-full font-black border border-amber-200 uppercase tracking-wider">
                        Mode Lokal (Offline JSON)
                      </span>
                    )}
                  </div>
                </div>

                {/* Status & Error Display */}
                {supabaseStatus && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Detail Koneksi</span>
                      <div className="space-y-1">
                        <p className="text-slate-600"><strong>Status Konfigurasi Env:</strong> {supabaseStatus.configured ? "✅ Terbaca" : "❌ Belum Diisi"}</p>
                        <p className="text-slate-600"><strong>Supabase URL:</strong> <code className="bg-slate-200/50 px-1 py-0.5 rounded text-[10px] font-mono">{supabaseStatus.supabaseUrl || "Belum dikonfigurasi"}</code></p>
                        <p className="text-slate-600"><strong>Tipe Sinkronisasi:</strong> Otomatis (Real-time Cloud Sync + Local Cache Fallback)</p>
                      </div>
                    </div>

                    {supabaseStatus.error ? (
                      <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-xl space-y-2 text-rose-700">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-rose-500 block">Log Error / Catatan</span>
                        <p className="font-medium leading-relaxed">{supabaseStatus.error}</p>
                        <p className="text-[10px] text-rose-500 font-normal">Pastikan Anda telah membuat tabel <code className="bg-rose-100 px-1 py-0.5 rounded font-mono text-[9px]">store_state</code> menggunakan kode SQL di sebelah kanan.</p>
                      </div>
                    ) : supabaseStatus.connected ? (
                      <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-xl space-y-2 text-emerald-800">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-500 block">Koneksi Berhasil</span>
                        <p className="font-semibold">Semua data produk, pesanan, dan promo kini tersimpan dengan aman di Cloud Supabase Anda secara real-time.</p>
                        <p className="text-[10px] text-emerald-600 font-normal">Jika koneksi terputus sewaktu-waktu, sistem akan otomatis beralih menggunakan basis data lokal cadangan agar transaksi pembeli tetap berjalan lancar.</p>
                      </div>
                    ) : (
                      <div className="bg-slate-50 p-4 rounded-xl space-y-2 text-slate-500">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Panduan Singkat</span>
                        <p className="leading-relaxed">Sistem saat ini berjalan menggunakan basis data cadangan lokal JSON. Hubungkan ke Supabase Anda untuk mendapatkan database berbasis cloud yang permanen dan andal.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Setup Steps */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                  {/* Step 1: SQL Setup */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-900 text-white text-[10px] font-bold">1</span>
                      <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Buat Tabel di Supabase SQL Editor</h3>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Masuk ke dashboard Supabase Anda, buka menu <strong>SQL Editor</strong>, lalu salin dan jalankan perintah query berikut untuk membuat tabel penyimpanan data:
                    </p>

                    <div className="relative group rounded-xl overflow-hidden border border-slate-200">
                      <pre className="bg-slate-900 text-[#CCFF00] font-mono text-[10px] p-4 overflow-x-auto max-h-40 leading-relaxed text-left">
                        {supabaseStatus?.sqlSetup || `CREATE TABLE IF NOT EXISTS store_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);`}
                      </pre>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(supabaseStatus?.sqlSetup || `CREATE TABLE IF NOT EXISTS store_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);`);
                          alert("Query SQL berhasil disalin!");
                        }}
                        className="absolute top-2 right-2 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white text-[9px] px-2.5 py-1.5 rounded-lg border border-white/10 transition-all font-black uppercase tracking-wider cursor-pointer"
                      >
                        Salin SQL
                      </button>
                    </div>
                  </div>

                  {/* Step 2: Env Configuration */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-900 text-white text-[10px] font-bold">2</span>
                      <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Masukkan Environment Variables</h3>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Buka menu <strong>Secrets / Pengaturan API</strong> di AI Studio Build (atau edit file <code className="bg-slate-100 font-mono text-[10px] px-1 py-0.5 rounded">.env</code> Anda) dan tambahkan variabel-variabel berikut dengan detail API Key dari Supabase Project Settings Anda:
                    </p>

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 text-[11px] space-y-3">
                      <div className="space-y-1 text-left">
                        <span className="font-mono text-slate-500 text-[10px] font-bold block">SUPABASE_URL</span>
                        <p className="text-slate-400 text-[10px] leading-normal font-normal">URL API dari menu Project Settings &gt; API. Contoh: <code className="bg-slate-100 text-slate-600 px-1 font-mono rounded">https://xyzabc.supabase.co</code></p>
                      </div>
                      <div className="space-y-1 text-left border-t border-slate-200/50 pt-2.5">
                        <span className="font-mono text-slate-500 text-[10px] font-bold block">SUPABASE_KEY</span>
                        <p className="text-slate-400 text-[10px] leading-normal font-normal">Kunci anon/public dari menu Project Settings &gt; API &gt; anon / public key.</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={fetchSupabaseStatus}
                        className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[10px] px-3.5 py-2 rounded-xl transition-all border border-slate-200 cursor-pointer uppercase tracking-wider"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingSupabaseStatus ? 'animate-spin' : ''}`} />
                        Cek Status Koneksi
                      </button>

                      <button
                        type="button"
                        disabled={pushingSupabase || !supabaseStatus?.configured}
                        onClick={handlePushSupabase}
                        className={`inline-flex items-center gap-1.5 font-black text-[10px] px-4 py-2 rounded-xl transition-all shadow-sm uppercase tracking-wider cursor-pointer ${
                          !supabaseStatus?.configured
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                            : "bg-indigo-600 hover:bg-[#CCFF00] hover:text-[#1A1A1A] text-white"
                        }`}
                      >
                        {pushingSupabase ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            Mengunggah...
                          </>
                        ) : (
                          <>
                            <Database className="w-3.5 h-3.5" />
                            Uji Masukkan Semua Data
                          </>
                        )}
                      </button>
                    </div>

                    {pushResult && (
                      <div className={`p-3.5 rounded-xl text-[11px] leading-relaxed font-medium border ${
                        pushResult.success 
                          ? "bg-emerald-50 text-emerald-800 border-emerald-100" 
                          : "bg-rose-50 text-rose-800 border-rose-100"
                      }`}>
                        <div className="flex gap-2 items-start">
                          <span className="font-bold">{pushResult.success ? "✓ Sukses:" : "✗ Gagal:"}</span>
                          <p>{pushResult.message}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          </main>
        </div>
      )}

      {/* -------------------------------------------------------------
          SHARED SLIDING CART DRAWER FOR CUSTOMER SHOP (vapean.id)
          ------------------------------------------------------------- */}
      {showCart && (
        <div className="fixed inset-0 z-50 overflow-hidden text-left">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity" onClick={() => setShowCart(false)} />
          
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between">
              
              {/* Drawer Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                  <ShoppingBag className="w-5 h-5 text-emerald-500" />
                  Keranjang Belanja
                </h2>
                <button onClick={() => setShowCart(false)} className="text-xs text-slate-400 hover:text-slate-700 font-bold cursor-pointer">
                  Tutup
                </button>
              </div>

              {/* Drawer Body Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.map((item) => (
                  <div key={item.id} id={`cart-item-${item.id}`} className="flex items-center gap-4 py-3 border-b border-slate-50">
                    <div className="w-12 h-12 rounded border border-slate-100 overflow-hidden bg-slate-50 flex-shrink-0">
                      <img src={item.image || undefined} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 text-left">
                      <h4 className="font-extrabold text-xs text-slate-900 line-clamp-1">{item.name}</h4>
                      <span className="text-[10px] text-slate-400 font-mono uppercase">SKU: {item.sku}</span>
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-black text-xs text-slate-900">Rp{item.price.toLocaleString("id-ID")}</span>
                        
                        {/* Add/Subtract quantity triggers */}
                        <div className="flex items-center gap-1.5 border border-slate-100 bg-slate-50 rounded-lg p-0.5">
                          <button onClick={() => updateCartQty(item.id, item.quantity - 1)} className="px-2 py-0.5 text-xs text-slate-500 font-bold">-</button>
                          <span className="text-xs font-black font-mono px-1.5">{item.quantity}</span>
                          <button onClick={() => updateCartQty(item.id, item.quantity + 1)} className="px-2 py-0.5 text-xs text-slate-500 font-bold">+</button>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="p-1.5 text-slate-350 hover:text-rose-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {cart.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-24 text-center text-slate-400">
                    <ShoppingBag className="w-12 h-12 text-slate-200 mb-3" />
                    <span className="font-bold text-xs">Keranjang Anda Kosong</span>
                    <span className="text-[10px] text-slate-400 mt-1 max-w-[200px]">Silakan cari produk vape kesayangan Anda dan masukkan keranjang.</span>
                  </div>
                )}
              </div>

              {/* Drawer Voucher / Checkout Footprint */}
              {cart.length > 0 && (
                <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
                  {/* Voucher code form */}
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value)}
                      placeholder="Masukkan kode kupon"
                      className="flex-1 bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none"
                    />
                    <button type="submit" className="bg-slate-900 text-white font-bold text-xs px-4 py-2 rounded-xl">
                      Gunakan
                    </button>
                  </form>

                  {/* Applied promo badge */}
                  {appliedPromo && (
                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-[10px] font-bold p-2 rounded-lg flex justify-between items-center">
                      <span>Voucher {appliedPromo.code} Terpasang!</span>
                      <button onClick={removePromo} className="text-red-500 underline font-black">Hapus</button>
                    </div>
                  )}

                  {/* Pricing footprint */}
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-slate-900">Rp{cartSubtotalBeforePromo.toLocaleString("id-ID")}</span>
                    </div>
                    {appliedPromo && (
                      <div className="flex justify-between text-emerald-600 font-medium">
                        <span>Diskon Kupon</span>
                        <span>-Rp{discountValue.toLocaleString("id-ID")}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-black text-sm text-slate-950 pt-2 border-t border-slate-200">
                      <span>Grand Total</span>
                      <span>Rp{cartGrandTotal.toLocaleString("id-ID")}</span>
                    </div>
                  </div>

                  {/* Checkout inputs */}
                  <div className="pt-3 border-t border-slate-200 text-xs text-slate-600 text-left space-y-2.5">
                    <span className="font-black text-[10px] tracking-widest text-slate-400 block uppercase">Alamat Kirim Dropship</span>
                    <input type="text" placeholder="Nama Lengkap Penerima" required value={checkoutName} onChange={(e) => setCheckoutName(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800" />
                    <input type="text" placeholder="Nomor Telepon" required value={checkoutPhone} onChange={(e) => setCheckoutPhone(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800" />
                    <input type="text" placeholder="Alamat Lengkap (Jalan, No Rumah, Apartment)" required value={checkoutStreet} onChange={(e) => setCheckoutStreet(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800" />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" placeholder="Kota" required value={checkoutCity} onChange={(e) => setCheckoutCity(e.target.value)} className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800" />
                      <input type="text" placeholder="Provinsi" required value={checkoutProvince} onChange={(e) => setCheckoutProvince(e.target.value)} className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800" />
                    </div>
                    <input type="text" placeholder="Catatan untuk Driver / Kurir" value={checkoutNotes} onChange={(e) => setCheckoutNotes(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800" />
                  </div>

                  <button
                    id="checkout-confirm-btn"
                    onClick={handleCheckoutSubmit}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs py-3.5 rounded-xl transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
                  >
                    PROSES PEMBAYARAN QRIS
                  </button>

                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          ACTIVE QRIS PAYMENT POPUP / STEP (vapean.id checkout finish)
          ------------------------------------------------------------- */}
      {activeCheckoutOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
          
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl max-w-md w-full relative z-10 overflow-hidden text-left">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 bg-neutral-950 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="font-extrabold text-sm tracking-tight">QRIS Static Merchant</span>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                {activeCheckoutOrder.id}
              </span>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-5 text-center">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block">Silakan Lakukan Pembayaran Sebesar</span>
                
                {/* Grand Total showcasing the critical unique payment code fraction */}
                <h3 className="text-2xl font-black text-slate-950 font-sans tracking-tight">
                  Rp{activeCheckoutOrder.total.toLocaleString("id-ID")}
                </h3>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full inline-block font-extrabold">
                  Kode Unik Transaksi: +{activeCheckoutOrder.uniqueCode}
                </span>
                <p className="text-[10px] text-slate-400 mt-1 max-w-[300px] mx-auto leading-relaxed">
                  Penting: Harap transfer nominal **Tepat Sama Persis** hingga 3 digit kode unik terakhir untuk kelancaran mutasi rekening otomatis admin.
                </p>
              </div>

              {/* QRIS Code representation (Apple-styled card with shadow) */}
              <div className="w-52 h-52 bg-slate-50 border border-slate-100/60 rounded-xl mx-auto flex items-center justify-center p-3.5 shadow-sm">
                <img 
                  src={activeCheckoutOrder.qrUrl || (activeCheckoutOrder.qrString ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(activeCheckoutOrder.qrString)}` : (settings?.qrisCodeUrlUrl || "https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg"))} 
                  alt="Vapean QRIS Merchant Code" 
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Payment Details Area */}
              <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 leading-normal space-y-1 text-left">
                <p className="font-bold text-slate-700">Detail Alamat Dropship:</p>
                <p>{activeCheckoutOrder.shippingAddress.recipientName} ({activeCheckoutOrder.shippingAddress.phone})</p>
                <p>{activeCheckoutOrder.shippingAddress.street}, {activeCheckoutOrder.shippingAddress.city}</p>
              </div>

              {/* Bukti Pembayaran Section */}
              <div className="border border-slate-100 bg-slate-50/50 p-4 rounded-xl text-xs space-y-3 text-left">
                <span className="font-black text-slate-800 uppercase text-[10px] tracking-wider block">Unggah Bukti Pembayaran</span>
                
                {activeCheckoutOrder.paymentReceiptUrl ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-emerald-600 font-extrabold text-[11px] uppercase">
                      <Check className="w-4 h-4" />
                      Bukti Pembayaran Terunggah
                    </div>
                    <div className="w-24 h-24 border border-slate-200 rounded-lg overflow-hidden bg-white mx-auto p-1 shadow-sm">
                      <img src={activeCheckoutOrder.paymentReceiptUrl} alt="Bukti Pembayaran" className="w-full h-full object-contain" />
                    </div>
                    <p className="text-[10px] text-slate-400 text-center">Anda dapat mengganti bukti pembayaran dengan memilih file baru di bawah ini.</p>
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-400 leading-normal">Silakan upload foto atau screenshot bukti transfer sukses Anda agar pesanan dapat segera diproses oleh Admin.</p>
                )}

                <div className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-xl p-4 transition-colors text-center bg-white relative group cursor-pointer">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = async () => {
                          const base64 = reader.result as string;
                          const ok = await uploadPaymentReceipt(activeCheckoutOrder.id, base64);
                          if (ok) {
                            const updatedOrder = {
                              ...activeCheckoutOrder,
                              paymentReceiptUrl: base64
                            };
                            setActiveCheckoutOrder(updatedOrder);
                            
                            // Scroll smoothly to WhatsApp button
                            setTimeout(() => {
                              const btn = document.getElementById("whats-app-redirect-btn");
                              if (btn) {
                                btn.scrollIntoView({ behavior: "smooth", block: "center" });
                                btn.classList.add("ring-4", "ring-emerald-300", "animate-bounce");
                              }
                            }, 100);

                            // Auto-trigger WhatsApp redirect after 1.5 seconds
                            setTimeout(() => {
                              triggerWhatsAppRedirect(updatedOrder);
                            }, 1500);
                          } else {
                            alert("Gagal mengunggah bukti pembayaran.");
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer z-20" 
                  />
                  <div className="pointer-events-none space-y-1">
                    <Plus className="w-5 h-5 text-slate-400 mx-auto group-hover:text-emerald-500 transition-colors" />
                    <p className="text-[10px] text-slate-600 font-bold">Pilih foto atau Seret ke sini</p>
                    <p className="text-[9px] text-slate-400 font-normal">Format JPG, PNG, atau WebP</p>
                  </div>
                </div>
              </div>

              {/* Confirm WhatsApp trigger */}
              <button
                id="whats-app-redirect-btn"
                onClick={() => triggerWhatsAppRedirect(activeCheckoutOrder)}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs py-3 rounded-xl transition-all shadow-md shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                SAYA SUDAH BAYAR (Buka WhatsApp)
              </button>

              <button 
                onClick={() => setActiveCheckoutOrder(null)} 
                className="text-[10px] text-slate-400 hover:text-slate-600 font-bold underline cursor-pointer"
              >
                Kembali & Bayar Nanti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          SINGLE PRODUCT SPECIFICATIONS & REVIEWS DETAIL MODAL
          ------------------------------------------------------------- */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)} />
          
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl max-w-2xl w-full relative z-10 overflow-hidden flex flex-col md:flex-row h-[540px] md:h-[480px]">
            {/* Left Image Area */}
            <div className="md:w-1/2 bg-slate-50 relative overflow-hidden h-44 md:h-full flex-shrink-0">
              <img src={selectedProduct.images[0] || undefined} alt="" className="w-full h-full object-cover" />
              <span className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md text-white text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full border border-white/10">
                {selectedProduct.brandName}
              </span>
            </div>

            {/* Right Scrollable Info and Review Form Area */}
            <div className="flex-1 p-6 overflow-y-auto space-y-5 text-left">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{selectedProduct.categoryName}</span>
                  <h2 className="text-lg font-extrabold text-slate-950 tracking-tight mt-0.5">{selectedProduct.name}</h2>
                </div>
                <button onClick={() => setSelectedProduct(null)} className="text-slate-400 hover:text-slate-700 text-xs font-bold cursor-pointer">
                  Tutup
                </button>
              </div>

              {/* Price Details */}
              <div className="flex items-baseline gap-2 pt-2 border-t border-slate-50">
                <span className="text-lg font-black text-slate-950">
                  Rp{(selectedProduct.discountPrice || selectedProduct.price).toLocaleString("id-ID")}
                </span>
                {selectedProduct.discountPrice && (
                  <span className="text-xs text-slate-400 line-through">
                    Rp{selectedProduct.price.toLocaleString("id-ID")}
                  </span>
                )}
                <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded ml-2 ${
                  selectedProduct.stock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                }`}>
                  Stok: {selectedProduct.stock} Item
                </span>
              </div>

              {/* Specifications Block */}
              <div className="space-y-2">
                <h4 className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Spesifikasi</h4>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  {selectedProduct.specifications ? (
                    Object.entries(selectedProduct.specifications).map(([k, v]) => (
                      <div key={k} className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                        <span className="text-slate-400 block font-normal">{k}</span>
                        <span className="font-extrabold text-slate-800">{v}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400 italic">Spesifikasi standar pabrik.</p>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5 text-xs text-slate-500 leading-relaxed font-semibold">
                <h4 className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Deskripsi Produk</h4>
                <p className="bg-slate-50/50 p-3 rounded-lg border border-slate-100">{selectedProduct.description}</p>
              </div>

              {/* Submit Review form inside */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h4 className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Tinggalkan Ulasan Anda</h4>
                <form onSubmit={handleSubmitReviewSubmit} className="space-y-2.5 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text" 
                      required 
                      placeholder="Nama Anda" 
                      value={revName} 
                      onChange={(e) => setRevName(e.target.value)} 
                      className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs" 
                    />
                    <select 
                      value={revRating} 
                      onChange={(e) => setRevRating(Number(e.target.value))} 
                      className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-bold text-amber-500"
                    >
                      <option value="5">⭐⭐⭐⭐⭐ 5 Bintang</option>
                      <option value="4">⭐⭐⭐⭐ 4 Bintang</option>
                      <option value="3">⭐⭐⭐ 3 Bintang</option>
                      <option value="2">⭐⭐ 2 Bintang</option>
                      <option value="1">⭐ 1 Bintang</option>
                    </select>
                  </div>
                  <input 
                    type="text" 
                    required 
                    placeholder="Tulis ulasan produk..." 
                    value={revComment} 
                    onChange={(e) => setRevComment(e.target.value)} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs" 
                  />
                  <button 
                    type="submit" 
                    className="w-full bg-slate-900 text-white font-bold text-xs py-2 rounded-lg cursor-pointer"
                  >
                    Kirim Ulasan Terverifikasi
                  </button>
                </form>
              </div>

              {/* Add to Cart Trigger inside detailed view */}
              <button
                onClick={() => {
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                  setShowCart(true);
                }}
                disabled={selectedProduct.stock <= 0}
                className={`w-full py-3 text-xs font-black rounded-xl cursor-pointer ${
                  selectedProduct.stock > 0 
                    ? "bg-emerald-500 text-slate-950 hover:bg-emerald-600" 
                    : "bg-slate-100 text-slate-300 cursor-not-allowed"
                }`}
              >
                {selectedProduct.stock > 0 ? "MASUKKAN KERANJANG BELANJA" : "STOK HABIS"}
              </button>

            </div>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          DYNAMIC ADMIN LOGIN OVERLAY MODAL
          ------------------------------------------------------------- */}
      {showAdminLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowAdminLoginModal(false)} />
          
          <div className="bg-white rounded-2xl border border-slate-150 shadow-2xl max-w-sm w-full relative z-10 overflow-hidden text-left p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1A1A1A] uppercase tracking-tight">Login Portal Admin<span className="text-[#CCFF00]">.</span></h3>
              <button onClick={() => setShowAdminLoginModal(false)} className="text-xs text-slate-400 hover:text-slate-700 font-bold cursor-pointer">
                Tutup
              </button>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4 text-xs font-bold text-slate-700">
              {loginError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-600 p-2.5 rounded-lg text-[10px] font-bold">
                  {loginError}
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-slate-400">Username Admin</label>
                <input 
                  type="text" 
                  required 
                  value={loginUsername} 
                  onChange={(e) => setLoginUsername(e.target.value)} 
                  placeholder="Masukkan username" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" 
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-slate-400">Password Admin</label>
                <input 
                  type="password" 
                  required 
                  value={loginPassword} 
                  onChange={(e) => setLoginPassword(e.target.value)} 
                  placeholder="Masukkan password (format: ADM-XXX)" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#CCFF00]" 
                />
              </div>

              <button 
                type="submit" 
                className="w-full bg-[#1A1A1A] hover:bg-[#CCFF00] hover:text-[#1A1A1A] text-white font-black text-xs py-3 rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                MASUK SEBAGAI ADMIN
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
