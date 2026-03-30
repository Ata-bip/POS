"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, User, EyeOff, Eye, ShieldCheck, AlertCircle, Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    setTimeout(() => {
      const user = username.toLowerCase();
      
      if (user === "kasir" && password === "123") {
        router.push("/Cashier");
      } else if (user === "manager" && password === "123") {
        router.push("/Manager");
      } else if (user === "fat" && password === "123") {
        router.push("/FatPayroll");
      } else {
        setError("Username atau password salah. (Coba: kasir / manager / fat)");
        setIsLoading(false);
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-pink-50 flex items-center justify-center p-6 selection:bg-pink-200 font-sans relative overflow-hidden">
      
      {/* Ornamen Background Pink */}
      <div className="absolute top-0 -left-20 w-96 h-96 bg-pink-200/40 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute bottom-0 -right-20 w-[500px] h-[500px] bg-pink-300/20 rounded-full blur-3xl opacity-50"></div>

      {/* Card Login */}
      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-pink-200 border border-white p-10 relative z-10">
        
        {/* Header Logo */}
        <div className="flex flex-col items-center justify-center mb-10">
          <div className="w-20 h-20 bg-pink-500 text-white rounded-3xl flex items-center justify-center mb-4 shadow-lg shadow-pink-200 ring-8 ring-pink-50">
            <ShieldCheck size={40} />
          </div>
          <h1 className="text-4xl font-black text-pink-950 tracking-tight flex items-center gap-2">
            SkinPOS <Sparkles className="text-pink-400" size={24} />
          </h1>
          <p className="text-pink-400 text-xs font-bold uppercase tracking-[0.2em] mt-2 text-center">
            Esthetic Rosereve Japan <br/> Operasional Terpadu
          </p>
        </div>

        {/* Pesan Error */}
        {error && (
          <div className="mb-6 bg-rose-50 border border-rose-100 text-rose-500 px-4 py-3 rounded-2xl flex items-center gap-3 text-xs font-bold animate-shake">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Form Login */}
        <form onSubmit={handleLogin} className="space-y-6">
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-pink-400 uppercase tracking-widest ml-1">Username</label>
            <div className="relative group">
              <User size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-300 group-focus-within:text-pink-500 transition-colors" />
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username" 
                className="w-full bg-white border border-pink-100 text-pink-950 px-12 py-4 rounded-2xl outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-300 transition-all font-medium placeholder:text-pink-200 shadow-sm"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-pink-400 uppercase tracking-widest ml-1">Password</label>
            <div className="relative group">
              <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-300 group-focus-within:text-pink-500 transition-colors" />
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                className="w-full bg-white border border-pink-100 text-pink-950 pl-12 pr-14 py-4 rounded-2xl outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-300 transition-all font-medium placeholder:text-pink-200 shadow-sm"
                required
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-pink-200 hover:text-pink-500 transition-colors p-1"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all shadow-xl shadow-pink-200 active:scale-95 ${
              isLoading 
                ? "bg-pink-300 text-white cursor-wait" 
                : "bg-pink-500 text-white hover:bg-pink-600 shadow-pink-200"
            }`}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              "Masuk ke Sistem"
            )}
          </button>

        </form>

        <p className="text-center text-[10px] font-bold text-pink-300 mt-10 uppercase tracking-widest">
          Butuh Bantuan? <br/>
          <span className="text-pink-400 cursor-pointer hover:underline">Hubungi IT Support Admin</span>
        </p>

      </div>
    </div>
  );
} 