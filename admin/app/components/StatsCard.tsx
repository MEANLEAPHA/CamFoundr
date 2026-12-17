"use client";

import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color?: "gold" | "blue" | "emerald" | "purple" | "red";
  subtitle?: string;
  trend?: string;
  loading?: boolean;
}

export default function StatsCard({
  title,
  value,
  icon: Icon,
  color = "gold",
  subtitle,
  trend,
  loading,
}: StatsCardProps) {
  const colorStyles = {
    gold: {
      bg: "bg-amber-500/10",
      text: "text-amber-400",
      border: "border-amber-500/20",
      glow: "hover:border-amber-500/40 hover:shadow-amber-500/5",
    },
    blue: {
      bg: "bg-sky-500/10",
      text: "text-sky-400",
      border: "border-sky-500/20",
      glow: "hover:border-sky-500/40 hover:shadow-sky-500/5",
    },
    emerald: {
      bg: "bg-emerald-500/10",
      text: "text-emerald-400",
      border: "border-emerald-500/20",
      glow: "hover:border-emerald-500/40 hover:shadow-emerald-500/5",
    },
    purple: {
      bg: "bg-purple-500/10",
      text: "text-purple-400",
      border: "border-purple-500/20",
      glow: "hover:border-purple-500/40 hover:shadow-purple-500/5",
    },
    red: {
      bg: "bg-rose-500/10",
      text: "text-rose-400",
      border: "border-rose-500/20",
      glow: "hover:border-rose-500/40 hover:shadow-rose-500/5",
    },
  }[color];

  if (loading) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 animate-pulse">
        <div className="flex justify-between items-center mb-3">
          <div className="h-4 w-24 bg-slate-800 rounded" />
          <div className="h-8 w-8 bg-slate-800 rounded-xl" />
        </div>
        <div className="h-8 w-16 bg-slate-800 rounded mb-2" />
        <div className="h-3 w-32 bg-slate-800/60 rounded" />
      </div>
    );
  }

  return (
    <div
      className={`bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 shadow-lg shadow-black/20 ${colorStyles.glow}`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center border ${colorStyles.bg} ${colorStyles.text} ${colorStyles.border}`}
        >
          <Icon size={18} />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div className="text-2xl font-black text-white tracking-tight font-mono">
          {typeof value === "number" ? value.toLocaleString() : value}
        </div>
        {trend && (
          <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            {trend}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1.5 truncate">
          {subtitle}
        </p>
      )}
    </div>
  );
}
