"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  LayoutDashboard, ShieldAlert, TrendingUp, Receipt, Users, 
  LogOut, CheckCircle2, Clock, RefreshCw, LockKeyhole
} from "lucide-react";

export default function ManagerDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"dashboard" | "voids">("dashboard");
  const [dynamicPin, setDynamicPin] = useState("------");
  const [countdown, setCountdown] = useState(60);

  // STATE UNTUK MENARIK DATA REALTIME DARI KASIR
  const [orders, setOrders] = useState<any[]>([]);

  // AUTO-SYNC DENGAN DATABASE LOKAL BROWSER (Setiap 1 Detik)
  useEffect(() => {
    const syncData = () => {
      const savedOrders = localStorage.getItem("skinpos_shared_orders");
      if (savedOrders) setOrders(JSON.parse(savedOrders));
    };
    syncData(); // Panggil pertama
    const interval = setInterval(syncData, 1000); // Sinkronisasi tiap detik
    return () => clearInterval(interval);
  }, []);

  // GENERATOR PIN DINAMIS
  useEffect(() => {
    const generateNewPin = () => {
      const newPin = Math.floor(100000 + Math.random() * 900000).toString();
      setDynamicPin(newPin);
      setCountdown(60); 
      if (typeof window !== "undefined") {
        localStorage.setItem("manager_live_pin", newPin);
      }
    };
    generateNewPin();
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) { generateNewPin(); return 60; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // PERHITUNGAN STATISTIK REAL-TIME BERDASARKAN PESANAN KASIR
  const completedOrders = orders.filter(o => o.status === "completed");
  const voidedOrders = orders.filter(o => o.status === "voided");
  const pendingOrders = orders.filter(o => o.status === "pending");

  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.grandTotal, 0);

  const handleLogout = () => router.push("/");

  return (
    <div className="flex h-screen bg-pink-50 font-sans text-pink-950 selection:bg-pink-200">
      
      {/* SIDEBAR MANAGER */}
      <div className="w-72 bg-white flex flex-col h-full shadow-[4px_0_24px_rgba(252,165,165,0.2)] border-r border-pink-100 z-20">
        <div className="p-6 border-b border-pink-100 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-pink-500 text-white rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-pink-200">M</div>
          <h1 className="text-xl font-black text-pink-950 tracking-tight">Manager Portal</h1>
          <p className="text-xs font-bold text-pink-400 mt-1 uppercase tracking-widest">SkinPOS System</p>
        </div>

        <div className="flex-1 py-6 space-y-2 px-4 overflow-y-auto">
          <button onClick={() => setActiveTab("dashboard")} className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === "dashboard" ? "bg-pink-50 text-pink-600 border border-pink-100" : "text-pink-400 hover:text-pink-600"}`}>
            <LayoutDashboard size={20} /> Dashboard Real-time
          </button>
          <button onClick={() => setActiveTab("voids")} className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === "voids" ? "bg-pink-50 text-pink-600 border border-pink-100" : "text-pink-400 hover:text-pink-600"}`}>
            <div className="flex items-center gap-3"><ShieldAlert size={20} /> Antrean Kasir</div>
            {pendingOrders.length > 0 && <span className="bg-pink-600 text-white text-[10px] px-2 py-0.5 rounded-full">{pendingOrders.length}</span>}
          </button>
        </div>

        {/* KOTAK GENERATOR PIN DINAMIS */}
        <div className="p-5 border-t border-pink-100 bg-pink-50/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-6 -mt-6 text-pink-200/50"><LockKeyhole size={100} /></div>
          <div className="relative z-10">
            <p className="text-[10px] font-black text-pink-400 uppercase tracking-widest flex items-center gap-2 mb-2"><RefreshCw size={12} className={countdown < 5 ? "animate-spin text-rose-500" : ""} /> Live Void PIN</p>
            <div className="bg-white px-4 py-3 rounded-2xl border border-pink-200 flex items-center justify-center mb-3">
              <h2 className="text-3xl font-black text-pink-900 tracking-[0.2em]">{dynamicPin}</h2>
            </div>
            <div className="w-full bg-pink-200/50 rounded-full h-1.5 mb-2 overflow-hidden">
              <div className={`h-1.5 rounded-full transition-all duration-1000 ${countdown < 10 ? "bg-rose-500" : "bg-pink-500"}`} style={{ width: `${(countdown / 60) * 100}%` }}></div>
            </div>
            <p className={`text-[10px] font-bold text-center uppercase tracking-widest ${countdown < 10 ? "text-rose-500 animate-pulse" : "text-pink-400"}`}>Kedaluwarsa dalam {countdown}s</p>
          </div>
        </div>

        <div className="p-4 border-t border-pink-100 bg-white">
          <button onClick={handleLogout} className="w-full flex justify-center gap-2 bg-white border border-rose-200 text-rose-500 px-4 py-3 rounded-xl text-sm font-bold hover:bg-rose-50"><LogOut size={18} /> Keluar</button>
        </div>
      </div>

      {/* KONTEN UTAMA */}
      <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
        <div className="flex justify-between items-end mb-10 pb-6 border-b border-pink-200/50">
          <div>
            <h2 className="text-3xl font-black text-pink-950 tracking-tight">{activeTab === "dashboard" ? "Dashboard Operasional" : "Live Antrean Kasir"}</h2>
            <p className="text-pink-500 font-medium mt-2">{activeTab === "dashboard" ? "Laporan berjalan secara live." : "Daftar pesanan kasir yang membutuhkan PIN Anda."}</p>
          </div>
        </div>

        {/* TAB 1: DASHBOARD REALTIME (TERHUBUNG KE KASIR) */}
        {activeTab === "dashboard" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-pink-100 shadow-xl shadow-pink-100/50">
              <div className="p-3 bg-pink-50 text-pink-600 rounded-2xl w-max mb-4"><TrendingUp size={24}/></div>
              <p className="text-pink-400 text-xs font-bold uppercase tracking-widest mb-1">Total Pendapatan Live</p>
              <h3 className="text-2xl font-black text-pink-950">Rp {totalRevenue.toLocaleString('id-ID')}</h3>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-pink-100 shadow-xl shadow-pink-100/50">
              <div className="p-3 bg-pink-50 text-pink-600 rounded-2xl w-max mb-4"><Receipt size={24}/></div>
              <p className="text-pink-400 text-xs font-bold uppercase tracking-widest mb-1">Transaksi Berhasil</p>
              <h3 className="text-2xl font-black text-pink-950">{completedOrders.length} <span className="text-sm font-medium">Struk</span></h3>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-pink-100 shadow-xl shadow-pink-100/50">
              <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl w-max mb-4"><ShieldAlert size={24}/></div>
              <p className="text-rose-400 text-xs font-bold uppercase tracking-widest mb-1">Transaksi Dibatalkan</p>
              <h3 className="text-2xl font-black text-rose-950">{voidedOrders.length} <span className="text-sm font-medium">Void</span></h3>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-pink-100 shadow-xl shadow-pink-100/50">
              <div className="p-3 bg-pink-50 text-pink-600 rounded-2xl w-max mb-4"><Users size={24}/></div>
              <p className="text-pink-400 text-xs font-bold uppercase tracking-widest mb-1">Antrean Saat Ini</p>
              <h3 className="text-2xl font-black text-pink-950">{pendingOrders.length} <span className="text-sm font-medium">Tertunda</span></h3>
            </div>
          </div>
        )}

        {/* TAB 2: ANTREAN VOID KASIR */}
        {activeTab === "voids" && (
          <div className="bg-white rounded-3xl border border-pink-100 shadow-xl shadow-pink-100/50 overflow-hidden">
            {pendingOrders.length === 0 ? (
              <div className="p-20 text-center"><CheckCircle2 size={64} className="text-pink-300 mx-auto mb-6" /><h3 className="text-2xl font-black text-pink-900">Tidak Ada Antrean</h3></div>
            ) : (
              <table className="w-full text-left">
                <thead className="bg-pink-50/50 border-b border-pink-100">
                  <tr>
                    <th className="p-6 text-xs font-bold text-pink-400 uppercase tracking-widest">Detail Transaksi (Live)</th>
                    <th className="p-6 text-xs font-bold text-pink-400 uppercase tracking-widest text-right">Total Harga</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-50">
                  {pendingOrders.map((req) => (
                    <tr key={req.id}>
                      <td className="p-6">
                        <span className="bg-pink-100 text-pink-700 px-3 py-1 rounded-lg text-xs font-bold">{req.id}</span>
                        <p className="text-xs font-bold text-pink-400 mt-2 flex items-center gap-1"><Clock size={12}/> {req.time}</p>
                      </td>
                      <td className="p-6 text-right">
                        <p className="text-xl font-black text-pink-600">Rp {req.grandTotal.toLocaleString('id-ID')}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}