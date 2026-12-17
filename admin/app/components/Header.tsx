"use client";

import { Bell, Search, ShieldCheck, Sparkles, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function Header({
  title,
  onRefresh,
}: {
  title: string;
  onRefresh?: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <header className="h-16 px-6 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md flex items-center justify-between shrink-0 sticky top-0 z-20">
      {/* Title & Path */}
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            {title}
            <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
              Live
            </span>
          </h1>
        </div>
      </div>

      {/* Center Search Input */}
      <div className="hidden md:flex items-center relative w-80">
        <Search
          size={16}
          className="absolute left-3.5 text-slate-400 pointer-events-none"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Global search (users, posts, blogs)..."
          className="w-full bg-slate-950/60 border border-slate-700/60 rounded-xl pl-9 pr-12 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/40 transition-all"
        />
        <kbd className="absolute right-2.5 px-1.5 py-0.5 text-[10px] text-slate-500 bg-slate-800 rounded border border-slate-700">
          ⌘K
        </kbd>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="p-2 text-slate-400 hover:text-amber-400 hover:bg-slate-800/60 rounded-lg transition-colors text-xs flex items-center gap-1.5"
            title="Refresh data"
          >
            <RefreshCw size={15} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        )}

        {/* Quick Link to Pending Blogs */}
        <Link
          href="/blogs?status=pending"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-all"
        >
          <Sparkles size={14} className="text-amber-400" />
          <span>Approval Queue</span>
        </Link>

        {/* Status Pill */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          System Operational
        </div>

        {/* Notifications Icon */}
        <button
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/60 rounded-lg transition-colors relative"
          title="Notifications"
        >
          <Bell size={17} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full ring-2 ring-slate-900" />
        </button>

        {/* Admin Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-bold text-xs ring-2 ring-amber-500/20">
          A
        </div>
      </div>
    </header>
  );
}
