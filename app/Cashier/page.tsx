"use client";

import React, { useState, useEffect } from "react";
import { 
  ShoppingCart, Search, UserCheck, Trash2, CheckCircle2, 
  PackagePlus, AlertTriangle, ShieldAlert, FileText, Clock, FileWarning, XCircle, History
} from "lucide-react";

const INITIAL_INVENTORY = [
  { id: "P01", name: "Serum Vitamin C", price: 120000, stock: 10 },
  { id: "P02", name: "Sunscreen SPF 50", price: 85000, stock: 15 },
  { id: "P03", name: "Facial Wash Acne", price: 65000, stock: 5 },
  { id: "T01", name: "Treatment Glowing", price: 250000, stock: 999 },
];

const MEMBER_DB = [
  { phone: "08123456789", name: "Nanda", discount: 0.10 },
  { phone: "08987654321", name: "Sarah", discount: 0.15 },
];

export default function CashierDashboard() {
  const [activeTab, setActiveTab] = useState<"kasir" | "stok" | "void">("kasir");
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [cart, setCart] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [activeMember, setActiveMember] = useState<{name: string, discount: number} | null>(null);
  const [showReceipt, setShowReceipt] = useState<any>(null); 
  const [stockInput, setStockInput] = useState<{id: string, qty: number}>({ id: "", qty: 0 });

  // STATE ORDER YANG TERINTEGRASI SECARA REAL-TIME DENGAN MANAGER
  const [orders, setOrders] = useState<any[]>([]);

  // AUTO-SYNC DENGAN DATABASE LOKAL BROWSER (Setiap 1 Detik)
  useEffect(() => {
    const syncData = () => {
      const savedOrders = localStorage.getItem("skinpos_shared_orders");
      if (savedOrders) setOrders(JSON.parse(savedOrders));
    };
    syncData(); // Panggil pertama kali
    const interval = setInterval(syncData, 1000); // Tarik data baru tiap detik
    return () => clearInterval(interval);
  }, []);

  // Fungsi khusus untuk menyimpan ke state DAN ke memori bersama
  const updateSharedOrders = (newOrders: any[]) => {
    setOrders(newOrders);
    localStorage.setItem("skinpos_shared_orders", JSON.stringify(newOrders));
  };

  const pendingCount = orders.filter(o => o.status === "pending").length;

  const handleAddToCart = (item: any) => {
    if (item.stock <= 0) return alert("Stok habis!");
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) {
        if (existing.qty >= item.stock) return prev;
        return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const handleRemoveFromCart = (id: string) => setCart(prev => prev.filter(item => item.id !== id));

  const handleCheckMember = () => {
    const member = MEMBER_DB.find(m => m.phone === memberPhone);
    if (member) {
      setActiveMember(member);
      alert(`Member ditemukan! Diskon ${member.discount * 100}% aktif.`);
    } else {
      setActiveMember(null);
      alert("Member tidak ditemukan.");
    }
  };

  const handleProsesPesanan = () => {
    if (cart.length === 0) return;
    const orderId = "ORD-" + Math.floor(1000 + Math.random() * 9000);

    setInventory(prev => prev.map(item => {
      const cartItem = cart.find(c => c.id === item.id);
      if (cartItem) return { ...item, stock: item.stock - cartItem.qty };
      return item;
    }));

    const newOrder = {
      id: orderId,
      items: [...cart],
      member: activeMember,
      subtotal: subtotal,
      discountAmount: discountAmount,
      grandTotal: grandTotal,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "pending" 
    };

    updateSharedOrders([newOrder, ...orders]); // SIMPAN KE MEMORI BERSAMA
    setCart([]);
    setActiveMember(null);
    setMemberPhone("");
    alert(`Pesanan ${orderId} diproses ke antrean.`);
  };

  const handleBatalVoid = (order: any) => {
    const pin = prompt(`Masukkan PIN Manager (Lihat di Layar Manager):`);
    const validLivePin = localStorage.getItem("manager_live_pin");

    if (pin === validLivePin) { 
      setInventory(prev => prev.map(item => {
        const voidedItem = order.items.find((c: any) => c.id === item.id);
        if (voidedItem) return { ...item, stock: item.stock + voidedItem.qty };
        return item;
      }));

      const updatedOrders = orders.map(o => o.id === order.id ? { ...o, status: "voided" } : o);
      updateSharedOrders(updatedOrders); // SIMPAN KE MEMORI BERSAMA
      alert(`Transaksi ${order.id} berhasil dibatalkan (VOID).`);
    } else {
      alert("PIN SALAH! Atau waktu PIN sudah habis.");
    }
  };

  const handleSelesaikanTransaksi = (order: any) => {
    setShowReceipt(order);
    const updatedOrders = orders.map(o => o.id === order.id ? { ...o, status: "completed" } : o);
    updateSharedOrders(updatedOrders); // SIMPAN KE MEMORI BERSAMA
  };

  const handleAddStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockInput.id || stockInput.qty <= 0) return;
    setInventory(prev => prev.map(item => item.id === stockInput.id ? { ...item, stock: item.stock + Number(stockInput.qty) } : item));
    setStockInput({ id: "", qty: 0 });
    alert("Stok bertambah!");
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const discountAmount = activeMember ? subtotal * activeMember.discount : 0;
  const grandTotal = subtotal - discountAmount;
  const filteredInventory = inventory.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="flex h-screen bg-pink-50 font-sans text-pink-950 selection:bg-pink-200">
      
      {/* SIDEBAR NAVIGASI */}
      <div className="w-24 bg-white flex flex-col items-center py-6 gap-6 z-20 shadow-[4px_0_24px_rgba(252,165,165,0.2)] border-r border-pink-100">
        <div className="w-14 h-14 bg-pink-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-pink-200 mb-4">S</div>
        
        <button onClick={() => setActiveTab("kasir")} className={`flex flex-col items-center gap-1 w-full py-3 transition-all ${activeTab === "kasir" ? "text-pink-600 border-r-4 border-pink-500 bg-pink-50" : "text-pink-300 hover:text-pink-500 hover:bg-pink-50/50"}`}>
          <ShoppingCart size={24} /><span className="text-[10px] font-bold uppercase tracking-wider">Kasir</span>
        </button>

        <button onClick={() => setActiveTab("stok")} className={`flex flex-col items-center gap-1 w-full py-3 transition-all ${activeTab === "stok" ? "text-pink-600 border-r-4 border-pink-500 bg-pink-50" : "text-pink-300 hover:text-pink-500 hover:bg-pink-50/50"}`}>
          <PackagePlus size={24} /><span className="text-[10px] font-bold uppercase tracking-wider">Stok</span>
        </button>

        <button onClick={() => setActiveTab("void")} className={`flex flex-col items-center gap-1 w-full py-3 relative transition-all ${activeTab === "void" ? "text-pink-600 border-r-4 border-pink-500 bg-pink-50" : "text-pink-300 hover:text-pink-500 hover:bg-pink-50/50"}`}>
          <div className="relative">
            <ShieldAlert size={24} />
            {pendingCount > 0 && <span className="absolute -top-2 -right-2 bg-pink-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold shadow-sm border-2 border-white">{pendingCount}</span>}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider">Void</span>
        </button>
      </div>

      {/* KONTEN UTAMA */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* MODAL CETAK STRUK */}
        {showReceipt && (
          <div className="absolute inset-0 bg-pink-950/40 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="bg-white p-8 rounded-3xl w-96 shadow-2xl text-center border border-pink-100">
              <CheckCircle2 size={56} className="text-pink-500 mx-auto mb-4" />
              <h2 className="text-2xl font-black text-pink-900 mb-2">Transaksi Selesai</h2>
              <div className="bg-pink-50/50 p-5 rounded-2xl text-left mb-6 font-mono text-sm space-y-2 border border-pink-100">
                <div className="border-b border-dashed border-pink-200 pb-3 mb-3 text-center font-bold tracking-widest text-pink-900">SKINPOS RECEIPT</div>
                {showReceipt.items.map((c: any) => (
                  <div key={c.id} className="flex justify-between text-pink-800/80">
                    <span>{c.qty}x {c.name}</span><span>Rp {(c.price * c.qty).toLocaleString('id-ID')}</span>
                  </div>
                ))}
                <div className="border-t border-dashed border-pink-200 pt-3 mt-3">
                  <div className="flex justify-between font-black text-lg mt-3 text-pink-900"><span>TOTAL</span><span>Rp {showReceipt.grandTotal.toLocaleString('id-ID')}</span></div>
                </div>
              </div>
              <button onClick={() => setShowReceipt(null)} className="w-full bg-pink-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-pink-600 active:scale-95 transition-all shadow-lg shadow-pink-200">
                <FileText size={18} /> Tutup & Cetak Struk
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: KASIR */}
        {activeTab === "kasir" && (
          <>
            <div className="flex-1 flex flex-col p-8">
              <div className="flex gap-4 mb-8">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-300" size={20} />
                  <input type="text" placeholder="Cari Produk..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-4 rounded-2xl border border-pink-100 focus:border-pink-300 focus:ring-4 focus:ring-pink-100 outline-none font-medium text-pink-900" />
                </div>
                <div className="flex gap-2">
                  <input type="text" placeholder="No. HP Member" value={memberPhone} onChange={(e) => setMemberPhone(e.target.value)} className="w-48 px-4 py-4 rounded-2xl border border-pink-100 focus:border-pink-300 focus:ring-4 focus:ring-pink-100 outline-none font-medium text-pink-900 text-sm" />
                  <button onClick={handleCheckMember} className="bg-pink-500 text-white px-6 py-4 rounded-2xl font-bold hover:bg-pink-600 flex items-center gap-2 active:scale-95"><UserCheck size={18} /> Cek</button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pb-20 pr-2">
                {filteredInventory.map(item => (
                  <button key={item.id} onClick={() => handleAddToCart(item)} className="bg-white p-5 rounded-3xl border border-pink-100 text-left hover:border-pink-400 hover:shadow-xl hover:shadow-pink-100 hover:-translate-y-1 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-xs font-bold text-pink-400">{item.id}</span>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${item.stock > 0 ? 'bg-pink-100 text-pink-700' : 'bg-slate-100 text-slate-400'}`}>Stok: {item.stock}</span>
                    </div>
                    <h3 className="font-bold text-pink-950 mb-1 group-hover:text-pink-600 transition-colors">{item.name}</h3>
                    <p className="text-pink-500 font-bold">Rp {item.price.toLocaleString('id-ID')}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="w-[400px] bg-white border-l border-pink-100 flex flex-col shadow-2xl z-10 relative">
              <div className="p-6 border-b border-pink-50 bg-white">
                <h2 className="text-xl font-extrabold text-pink-950">Detail Transaksi</h2>
                {activeMember && <div className="mt-3 inline-flex bg-pink-100 text-pink-700 px-3 py-1.5 rounded-lg text-sm font-bold border border-pink-200 gap-2"><CheckCircle2 size={16}/> {activeMember.name} (-{activeMember.discount * 100}%)</div>}
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-pink-200 space-y-4"><ShoppingCart size={48} /><p className="font-medium text-sm text-pink-400">Keranjang kosong</p></div>
                ) : (
                  cart.map(item => (
                    <div key={item.id} className="flex justify-between items-center">
                      <div className="flex-1"><h4 className="text-sm font-bold text-pink-900">{item.name}</h4><p className="text-xs text-pink-400 mt-0.5">Rp {item.price.toLocaleString('id-ID')} x {item.qty}</p></div>
                      <div className="flex items-center gap-4"><span className="font-black text-sm text-pink-900">Rp {(item.price * item.qty).toLocaleString('id-ID')}</span><button onClick={() => handleRemoveFromCart(item.id)} className="text-pink-200 hover:text-pink-600"><XCircle size={18}/></button></div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-6 border-t border-pink-100 bg-pink-50/50 space-y-4">
                <div className="flex justify-between text-sm font-medium text-pink-600"><span>Subtotal</span><span>Rp {subtotal.toLocaleString('id-ID')}</span></div>
                <div className="flex justify-between text-sm font-bold text-pink-500"><span>Diskon</span><span>- Rp {discountAmount.toLocaleString('id-ID')}</span></div>
                <div className="flex justify-between text-2xl font-black text-pink-950 pt-3 border-t border-pink-200"><span>Total</span><span>Rp {grandTotal.toLocaleString('id-ID')}</span></div>
                <div className="pt-2">
                  <button onClick={handleProsesPesanan} disabled={cart.length === 0} className="w-full bg-pink-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-sm flex items-center justify-center gap-2 hover:bg-pink-600 disabled:opacity-50 active:scale-[0.98] transition-all"><Clock size={18} /> Proses Pesanan</button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: VOID */}
        {activeTab === "void" && (
          <div className="flex-1 p-8 overflow-y-auto">
            <h2 className="text-3xl font-black text-pink-950 tracking-tight flex items-center gap-3 mb-8"><History className="text-pink-500" size={32} /> Antrean & Riwayat</h2>
            {orders.length === 0 ? (
              <div className="bg-white border border-pink-200 border-dashed rounded-3xl p-16 text-center shadow-sm"><FileWarning size={64} className="text-pink-200 mx-auto mb-4" /><h3 className="text-xl font-bold text-pink-400">Belum ada riwayat pesanan</h3></div>
            ) : (
              <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {orders.map((order) => (
                  <div key={order.id} className={`rounded-3xl p-6 border flex flex-col shadow-sm transition-all ${order.status === "pending" ? "bg-white border-pink-200 shadow-pink-100" : order.status === "completed" ? "bg-white/60 border-emerald-100 opacity-90" : "bg-white/60 border-rose-100 opacity-80"}`}>
                    <div className="flex justify-between items-center mb-4 pb-4 border-b border-pink-100/50">
                      <div>
                        <span className="px-3 py-1 rounded-lg text-xs font-bold border bg-pink-100 text-pink-700">{order.id}</span>
                        <p className="text-xs font-bold text-pink-400 mt-2 flex items-center gap-1"><Clock size={12}/> {order.time}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-pink-950">Rp {order.grandTotal.toLocaleString('id-ID')}</p>
                      </div>
                    </div>
                    <div className="flex-1 mb-6 text-sm text-pink-800/80 space-y-1">
                      {order.items.map((item: any, idx: number) => <div key={idx} className="flex justify-between"><span>{item.qty}x {item.name}</span></div>)}
                    </div>
                    <div className="mt-auto">
                      {order.status === "pending" && (
                        <div className="grid grid-cols-2 gap-3">
                          <button onClick={() => handleBatalVoid(order)} className="bg-white text-rose-500 border border-rose-200 py-3 rounded-xl font-bold text-sm hover:bg-rose-50 flex items-center justify-center gap-2"><Trash2 size={16}/> Void Batal</button>
                          <button onClick={() => handleSelesaikanTransaksi(order)} className="bg-pink-500 text-white py-3 rounded-xl font-bold text-sm hover:bg-pink-600 flex items-center justify-center gap-2"><CheckCircle2 size={16}/> Selesaikan</button>
                        </div>
                      )}
                      {order.status === "completed" && <div className="bg-emerald-50 text-emerald-600 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2">Selesai</div>}
                      {order.status === "voided" && <div className="bg-rose-50 text-rose-500 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2">Dibatalkan</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: STOK */}
        {activeTab === "stok" && (
          <div className="flex-1 p-8 overflow-y-auto">
             <h2 className="text-3xl font-black text-pink-950 mb-8"><PackagePlus className="text-pink-500 inline-block mr-3" size={32} /> Input Barang Masuk</h2>
             <form onSubmit={handleAddStock} className="bg-white p-8 rounded-3xl border border-pink-100 shadow-xl mb-8 flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-sm font-bold text-pink-500 mb-2 block uppercase tracking-widest">Pilih Produk</label>
                <select value={stockInput.id} onChange={(e) => setStockInput({...stockInput, id: e.target.value})} className="w-full p-4 rounded-2xl border border-pink-100 bg-pink-50/50 font-medium text-pink-900 outline-none">
                  <option value="">-- Pilih Barang Kosmetik --</option>
                  {inventory.filter(i => i.id.startsWith("P")).map(item => <option key={item.id} value={item.id}>{item.name} (Sisa Fisik: {item.stock})</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-bold text-pink-500 mb-2 block uppercase tracking-widest">Jumlah</label>
                <input type="number" min="1" value={stockInput.qty} onChange={(e) => setStockInput({...stockInput, qty: Number(e.target.value)})} className="w-36 p-4 rounded-2xl border border-pink-100 bg-pink-50/50 font-medium text-pink-900 outline-none" />
              </div>
              <button type="submit" className="bg-pink-500 text-white px-8 py-4 rounded-2xl font-bold hover:bg-pink-600">Tambah</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}