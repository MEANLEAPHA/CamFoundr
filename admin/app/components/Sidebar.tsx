"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  BookOpen,
  Image as ImageIcon,
  CalendarDays,
  Flag,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

interface NavItem {
  label: string;
  href: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon: React.ComponentType<any>;
  badge?: number;
  highlightBadge?: boolean;
}

export default function Sidebar({ pendingBlogsCount = 0 }: { pendingBlogsCount?: number }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const navItems: NavItem[] = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "User ", href: "/users", icon: Users },
    { label: "Forum", href: "/forum", icon: FileText },
    {
      label: "Blog",
      href: "/blogs",
      icon: BookOpen,
      badge: pendingBlogsCount || undefined,
      highlightBadge: true,
    },
    { label: "GIF Library", href: "/gifs", icon: ImageIcon },
    { label: "Event", href: "/events", icon: CalendarDays },
    { label: "Reports & Feedbacks", href: "/reports", icon: Flag }
  ];

  return (
    <aside
      className="flex flex-col h-screen shrink-0 transition-all duration-300 border-r border-slate-800/80"
      style={{
        width: collapsed ? "74px" : "260px",
        background: "#0c1322",
      }}
    >
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-800/80">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 text-decoration-none">
          {/* CDL Logo Badge */}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20 font-black text-slate-950 text-sm tracking-wider">
            CDL
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black tracking-tight text-white font-mono">
                  CamFoundr
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                Control Console
              </p>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800/60 transition-colors shrink-0"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-2.5 py-3 overflow-y-auto space-y-1">
        {navItems.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group relative text-sm font-medium ${
                active
                  ? "bg-amber-500/15 text-amber-300 font-semibold border border-amber-500/30 shadow-sm shadow-amber-500/10"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              {/* Active left indicator bar */}
              {active && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-amber-400 rounded-r-full" />
              )}
              <Icon
                size={18}
                className={`shrink-0 transition-colors ${
                  active ? "text-amber-400" : "text-slate-400 group-hover:text-slate-200"
                }`}
              />
              {!collapsed && (
                <>
                  <span className="truncate flex-1">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                        item.highlightBadge
                          ? "bg-amber-500 text-slate-950 animate-pulse"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
              {collapsed && item.badge !== undefined && item.badge > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-slate-950" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Quick Website Switcher Link */}
      <div className="px-3 py-2 border-t border-slate-800/80">
        <a
          href="/settings"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-amber-300 hover:bg-slate-800/50 transition-colors"
        >
          <Settings size={18} />
          {!collapsed && <span>Settings</span>}
        </a>
      </div>

      {/* Admin User Card */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center font-bold text-slate-950 text-xs shadow-md">
              AD
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-950 rounded-full" />
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-100 truncate">
                Admin Supervisor
              </p>
              <p className="text-[11px] text-amber-400 truncate">
                admin@camfoundr.com
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
