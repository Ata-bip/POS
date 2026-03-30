"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Wallet, 
  ClipboardList, 
  FileSearch, 
  LogOut, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar,
  Download,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Search
} from "lucide-react";

export default function FatPayrollDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"keuangan" | "log" | "void">("keuangan");
  const [orders, setOrders] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // AUTO-SYNC DENGAN DATABASE LOKAL BROWSER (Sama dengan Kasir & Manager)
  useEffect(() => {
    const syncData = () => {
      const savedOrders = localStorage.getItem("skinpos_shared_orders");
      if (savedOrders) setOrders(JSON.parse(savedOrders));
    };
    syncData();
    const interval = setInterval(syncData, 1000);
    return () => clearInterval(interval);
  }, []);

  // --- LOGIKA PERHITUNGAN KEUANGAN ---
  const completedOrders = orders.filter(o => o.status === "completed");
  const voidedOrders = orders.filter(o => o.status === "voided");
  
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.grandTotal, 0);
  const potentialLoss = voidedOrders.reduce((sum, o) => sum + o.grandTotal, 0);

  // Filter Log Berdasarkan Search
  const filteredLogs = orders.filter(o => 
    o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (o.member?.name || "Non-Member").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = () => router.push("/");

  return (
    <div className="flex h-screen bg-pink-50 font-sans text-pink-950 selection:bg-pink-200">
      
      {/* ==========================================
          SIDEBAR FAT PAYROLL
      ========================================== */}
      <div className="w-72 bg-white flex flex-col h-full shadow-[4px_0_24px_rgba(252,165,165,0.1)] border-r border-pink-100 z-20">
        <div className="p-8 border-b border-pink-100 flex flex-col items-center">
          <div className="w-16 h-16 bg-pink-600 text-white rounded-3xl flex items-center justify-center mb-4 shadow-lg shadow-pink-200">
            <Wallet size={32} />
          </div>
          <h1 className="text-xl font-black text-pink-950 tracking-tight">FAT Payroll</h1>
          <p className="text-xs font-bold text-pink-400 mt-1 uppercase tracking-widest text-center">Finance & Audit Central</p>
        </div>

        <nav className="flex-1 py-8 px-4 space-y-2">
          <button 
            onClick={() => setActiveTab("keuangan")}
            className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${
              activeTab === "keuangan" ? "bg-pink-500 text-white shadow-lg shadow-pink-200" : "text-pink-400 hover:text-pink-600 hover:bg-pink-50"
            }`}
          >
            <TrendingUp size={20} /> Keuangan
          </button>
          
          <button 
            onClick={() => setActiveTab("log")}
            className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${
              activeTab === "log" ? "bg-pink-500 text-white shadow-lg shadow-pink-200" : "text-pink-400 hover:text-pink-600 hover:bg-pink-50"
            }`}
          >
            <ClipboardList size={20} /> Log Semua Transaksi
          </button>

          <button 
            onClick={() => setActiveTab("void")}
            className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl text-sm font-bold transition-all ${
              activeTab === "void" ? "bg-pink-500 text-white shadow-lg shadow-pink-200" : "text-pink-400 hover:text-pink-600 hover:bg-pink-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <FileSearch size={20} /> Audit Void
            </div>
            {voidedOrders.length > 0 && (
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${activeTab === 'void' ? 'bg-white text-pink-600' : 'bg-pink-600 text-white'}`}>
                {voidedOrders.length}
              </span>
            )}
          </button>
        </nav>

        <div className="p-6 border-t border-pink-100">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 bg-pink-50 text-pink-600 px-4 py-4 rounded-2xl text-sm font-bold hover:bg-pink-100 transition-all">
            <LogOut size={18} /> Keluar
          </button>
        </div>
      </div>

      {/* ==========================================
          MAIN CONTENT AREA
      ========================================== */}
      <div className="flex-1 overflow-y-auto p-10">
        
        {/* HEADER */}
        <div className="flex justify-between items-start mb-10">
          <div>
            <h2 className="text-3xl font-black text-pink-950 tracking-tight capitalize">
              {activeTab === "keuangan" ? "Manajemen Keuangan" : activeTab === "log" ? "Arsip Log Transaksi" : "Audit Transaksi Batal"}
            </h2>
            <div className="flex items-center gap-4 mt-2">
              <span className="flex items-center gap-1 text-xs font-bold text-pink-400 uppercase tracking-widest">
                <Calendar size={14} /> 30 Maret 2026
              </span>
              <span className="w-1.5 h-1.5 bg-pink-300 rounded-full"></span>
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Data Real-time</span>
            </div>
          </div>
          <button className="flex items-center gap-2 bg-white border border-pink-100 text-pink-600 px-5 py-3 rounded-2xl font-bold text-sm shadow-sm hover:bg-pink-50 transition-all">
            <Download size={18} /> Export Laporan (.CSV)
          </button>
        </div>

        {/* --- TAB 1: IHTISAR KEUANGAN --- */}
        {activeTab === "keuangan" && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-8 rounded-[2rem] border border-pink-100 shadow-xl shadow-pink-200/20">
                <p className="text-pink-400 text-xs font-black uppercase tracking-[0.2em] mb-2">Total Kas Masuk</p>
                <h3 className="text-3xl font-black text-pink-950">Rp {totalRevenue.toLocaleString('id-ID')}</h3>
                <div className="mt-4 flex items-center gap-1 text-emerald-500 font-bold text-xs">
                  <ArrowUpRight size={16} /> +12.5% vs Kemarin
                </div>
              </div>
              <div className="bg-white p-8 rounded-[2rem] border border-pink-100 shadow-xl shadow-pink-200/20">
                <p className="text-pink-400 text-xs font-black uppercase tracking-[0.2em] mb-2">Potensi Kerugian (Void)</p>
                <h3 className="text-3xl font-black text-rose-600">Rp {potentialLoss.toLocaleString('id-ID')}</h3>
                <div className="mt-4 flex items-center gap-1 text-rose-400 font-bold text-xs">
                  <ArrowDownRight size={16} /> Arus kas tertahan
                </div>
              </div>
              <div className="bg-white p-8 rounded-[2rem] border border-pink-100 shadow-xl shadow-pink-200/20">
                <p className="text-pink-400 text-xs font-black uppercase tracking-[0.2em] mb-2">Efisiensi Diskon</p>
                <h3 className="text-3xl font-black text-pink-950">15.2%</h3>
                <div className="mt-4 flex items-center gap-1 text-pink-400 font-bold text-xs">
                  <CheckCircle2 size={16} /> Sesuai Budgeting
                </div>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[2.5rem] border border-pink-100 shadow-xl shadow-pink-200/20">
               <h4 className="font-black text-pink-900 mb-6 flex items-center gap-2 text-lg">
                 <TrendingUp className="text-pink-500" /> Analisis Arus Kas Harian
               </h4>
               <div className="h-64 bg-pink-50/50 rounded-3xl border border-dashed border-pink-200 flex items-center justify-center text-pink-300 font-bold italic text-sm text-center p-10">
                 Grafik Keuangan akan muncul di sini secara otomatis berdasarkan pergerakan kasir...
               </div>
            </div>
          </div>
        )}

        {/* --- TAB 2: LOG TRANSAKSI --- */}
        {activeTab === "log" && (
          <div className="bg-white rounded-[2.5rem] border border-pink-100 shadow-xl shadow-pink-200/20 overflow-hidden animate-in fade-in duration-500">
            <div className="p-6 border-b border-pink-50 flex items-center gap-4">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-300" />
                <input 
                  type="text" 
                  placeholder="Cari ID Transaksi atau Nama Member..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-6 py-3 rounded-2xl bg-pink-50/50 border-none outline-none focus:ring-2 focus:ring-pink-200 text-sm font-medium"
                />
              </div>
            </div>
            <table className="w-full text-left">
              <thead className="bg-pink-50/50 border-b border-pink-100">
                <tr>
                  <th className="p-6 text-xs font-black text-pink-400 uppercase tracking-widest">Waktu & ID</th>
                  <th className="p-6 text-xs font-black text-pink-400 uppercase tracking-widest">Pelanggan</th>
                  <th className="p-6 text-xs font-black text-pink-400 uppercase tracking-widest">Status</th>
                  <th className="p-6 text-xs font-black text-pink-400 uppercase tracking-widest text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-50">
                {filteredLogs.map((o) => (
                  <tr key={o.id} className="hover:bg-pink-50/30 transition-colors">
                    <td className="p-6">
                      <p className="font-black text-pink-900">{o.id}</p>
                      <p className="text-[10px] font-bold text-pink-400 uppercase mt-1 tracking-wider">{o.time}</p>
                    </td>
                    <td className="p-6">
                      <p className="text-sm font-bold text-pink-800">{o.member ? o.member.name : "Umum / Walk-in"}</p>
                      <p className="text-[10px] font-medium text-pink-400">{o.items.length} Item Produk</p>
                    </td>
                    <td className="p-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                        o.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                        o.status === 'voided' ? 'bg-rose-50 text-rose-500 border-rose-100' : 
                        'bg-pink-50 text-pink-500 border-pink-100'
                      }`}>
                        {o.status === 'completed' ? <CheckCircle2 size={12}/> : o.status === 'voided' ? <XCircle size={12}/> : <Clock size={12}/>}
                        {o.status}
                      </span>
                    </td>
                    <td className="p-6 text-right font-black text-pink-900">
                      Rp {o.grandTotal.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* --- TAB 3: AUDIT TRANSAKSI BATAL (VOID) --- */}
        {activeTab === "void" && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-rose-50 border border-rose-100 p-6 rounded-3xl flex items-center gap-4 text-rose-600">
              <AlertCircle size={32} />
              <div>
                <h4 className="font-black">Laporan Audit Fraud</h4>
                <p className="text-sm font-medium opacity-80">Halaman ini menampilkan transaksi yang dibatalkan kasir. Pastikan bukti fisik barang sesuai dengan log di bawah.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {voidedOrders.length === 0 ? (
                <div className="bg-white p-20 rounded-[2.5rem] border border-dashed border-pink-200 text-center flex flex-col items-center">
                  <CheckCircle2 size={48} className="text-emerald-300 mb-4" />
                  <p className="font-bold text-pink-300 italic">Bersih. Tidak ada transaksi yang dibatalkan hari ini.</p>
                </div>
              ) : (
                voidedOrders.map((o) => (
                  <div key={o.id} className="bg-white p-6 rounded-3xl border border-pink-100 shadow-sm flex justify-between items-center group hover:border-rose-300 transition-all">
                    <div className="flex gap-6 items-center">
                      <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center">
                        <XCircle size={24} />
                      </div>
                      <div>
                        <p className="font-black text-pink-900 text-lg">{o.id}</p>
                        <p className="text-xs font-bold text-pink-400">Dibatalkan pada pukul {o.time} • Kasir: Elfin</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-black text-rose-600">Rp {o.grandTotal.toLocaleString('id-ID')}</p>
                      <button className="text-[10px] font-black uppercase tracking-tighter text-pink-400 hover:text-pink-600 mt-1">Detail Barang Void →</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}