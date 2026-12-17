"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Eye, EyeOff, Loader2, ArrowRight, Sparkles } from "lucide-react";
import { setToken } from "../lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleDirectBypass() {
    setToken("dev-admin-bypass-token");
    router.replace("/");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // Dev pass-through mode: always accept and enter dashboard
    setToken(key.trim() || "dev-admin-bypass-token");
    setTimeout(() => {
      router.replace("/");
    }, 200);
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden p-4"
      style={{ background: "#090d16" }}
    >
      {/* Background glow effects */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Card */}
      <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative z-10 space-y-6">
        {/* Brand header */}
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center font-black text-slate-950 text-xl shadow-xl shadow-amber-500/20 mb-4">
            CDL
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            CamFoundr Admin
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Community moderation & control deck
          </p>
        </div>

        {/* 1-Click Dev Pass Button */}
        <button
          onClick={handleDirectBypass}
          className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.01]"
        >
          <Sparkles size={16} />
          <span>Enter Dashboard (Dev Bypass Active)</span>
          <ArrowRight size={16} />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-800" />
          <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
            Or with Admin Key
          </span>
          <div className="flex-1 h-px bg-slate-800" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-400 font-semibold mb-1">
              Secret Key
            </label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="Enter admin secret key or leave blank..."
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-colors"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Shield size={14} />}
            <span>Sign In to Admin Deck</span>
          </button>
        </form>

        <p className="text-[11px] text-center text-slate-500">
          CamFoundr Control Deck · Auth bypass enabled for local setup
        </p>
      </div>
    </div>
  );
}
