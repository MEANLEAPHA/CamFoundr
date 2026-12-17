"use client";

import { useState } from "react";
import {
  Settings,
  Shield,
  Server,
  Database,
  Radio,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  Lock,
  Sliders,
  Bell,
  Cpu,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";

export default function SettingsPage() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [blogApprovalRequired, setBlogApprovalRequired] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handlePurgeCache = () => {
    showToast("⚡ Redis post & leaderboard caches cleared!");
  };

  return (
    <DashboardLayout title="Platform Configuration & Settings">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl shadow-amber-500/20 border border-amber-300 flex items-center gap-2 animate-bounce">
          <Sparkles size={18} />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6">
        <h2 className="text-xl font-bold text-white tracking-tight">
          System Configuration & Platform Policies
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Manage platform guardrails, database connections, editorial approval rules, and administrator profiles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editorial & Community Guardrails */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Sliders size={18} className="text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              Content & Editorial Policies
            </h3>
          </div>

          <div className="space-y-4 text-xs">
            {/* Blog Approval Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="max-w-[75%]">
                <p className="font-bold text-white">Require Admin Blog Approval</p>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  When enabled, all user-authored blogs remain in <em>Pending</em> status until an administrator approves them.
                </p>
              </div>
              <button
                onClick={() => {
                  setBlogApprovalRequired(!blogApprovalRequired);
                  showToast(
                    blogApprovalRequired
                      ? "Editorial approval requirement disabled."
                      : "Editorial approval requirement enforced!"
                  );
                }}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                  blogApprovalRequired ? "bg-amber-500" : "bg-slate-800"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-slate-950 transition-transform ${
                    blogApprovalRequired ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Maintenance Mode */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="max-w-[75%]">
                <p className="font-bold text-white">Platform Maintenance Mode</p>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Temporarily lock non-admin write access while running database migrations or maintenance.
                </p>
              </div>
              <button
                onClick={() => {
                  setMaintenanceMode(!maintenanceMode);
                  showToast(
                    maintenanceMode
                      ? "Maintenance mode disabled. Site is live!"
                      : "Maintenance mode enabled."
                  );
                }}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                  maintenanceMode ? "bg-rose-500" : "bg-slate-800"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-slate-950 transition-transform ${
                    maintenanceMode ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Redis Cache Flush */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <div>
                <p className="font-bold text-white">Purge Redis Caches</p>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Flush cached GIF pages, ranking leaderboards, and post feeds.
                </p>
              </div>
              <button
                onClick={handlePurgeCache}
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs flex items-center gap-1.5 border border-slate-700"
              >
                <RefreshCw size={13} />
                <span>Purge</span>
              </button>
            </div>
          </div>
        </div>

        {/* Infrastructure & Stack Health */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Cpu size={18} className="text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              System Infrastructure & Stack
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Database size={16} className="text-sky-400" />
                <div>
                  <p className="font-bold text-white">PostgreSQL (Supabase Pool)</p>
                  <p className="text-slate-400 text-[11px]">Port 6543 · Transaction Pooler</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Connected
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Server size={16} className="text-purple-400" />
                <div>
                  <p className="font-bold text-white">Express Backend API</p>
                  <p className="text-slate-400 text-[11px]">http://localhost:3000</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Port 3000
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Radio size={16} className="text-amber-400" />
                <div>
                  <p className="font-bold text-white">Socket.IO Realtime Gateway</p>
                  <p className="text-slate-400 text-[11px]">Chat, presence, and instant alerts</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Active
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield size={16} className="text-rose-400" />
                <div>
                  <p className="font-bold text-white">Admin Console Auth Guard</p>
                  <p className="text-slate-400 text-[11px]">Pass-through active for local dev</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Dev Pass Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

