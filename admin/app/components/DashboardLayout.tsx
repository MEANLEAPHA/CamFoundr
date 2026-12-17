"use client";

import Sidebar from "./Sidebar";
import Header from "./Header";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  pendingBlogsCount?: number;
  onRefresh?: () => void;
}

export default function DashboardLayout({
  children,
  title = "Dashboard",
  pendingBlogsCount = 0,
  onRefresh,
}: DashboardLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#090d16] text-slate-100 font-sans">
      <Sidebar pendingBlogsCount={pendingBlogsCount} />
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <Header title={title} onRefresh={onRefresh} />
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
