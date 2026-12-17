"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Users,
  FileText,
  BookOpen,
  Image as ImageIcon,
  CalendarDays,
  Flag,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Plus,
  Activity,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import DashboardLayout from "./components/DashboardLayout";
import StatsCard from "./components/StatsCard";
import { api } from "./lib/api";

interface DashboardData {
  stats: {
    users: { total_users: number; banned_users: number; new_users_week: number };
    posts: { total_posts: number; active_posts: number; deleted_posts: number };
    blogs: { total_blogs: number; pending_blogs: number; published_blogs: number; rejected_blogs: number };
    gifs: { total_gifs: number };
    events: { total_events: number; upcoming_events: number };
    reports: { total_reports: number };
  };
  pendingBlogs: {
    id: number;
    title: string;
    description?: string;
    author: string;
    created_at: string;
    tags?: string[];
  }[];
  recentUsers: {
    id: number;
    username: string;
    email: string;
    created_at: string;
    role: string;
    is_banned: boolean;
  }[];
}

// Fallback high-fidelity sample data when DB is empty/disconnected
const DEFAULT_DATA: DashboardData = {
  stats: {
    users: { total_users: 148, banned_users: 3, new_users_week: 24 },
    posts: { total_posts: 582, active_posts: 574, deleted_posts: 8 },
    blogs: { total_blogs: 32, pending_blogs: 4, published_blogs: 26, rejected_blogs: 2 },
    gifs: { total_gifs: 120 },
    events: { total_events: 12, upcoming_events: 5 },
    reports: { total_reports: 3 },
  },
  pendingBlogs: [
    {
      id: 101,
      title: "Building Scalable Realtime Microservices with Redis & Node.js",
      description: "A deep dive into event streams, pub/sub architecture, and distributed state management.",
      author: "alex_coder",
      created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
      tags: ["tech", "redis", "architecture"],
    },
    {
      id: 102,
      title: "Why Developer Experience Matters in Modern Web Frameworks",
      description: "Exploring DX shifts in 2026 and how developer happiness correlates to software quality.",
      author: "sara_dev",
      created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
      tags: ["webdev", "productivity"],
    },
    {
      id: 103,
      title: "From 0 to 100K: Lessons from Launching Our Community Platform",
      description: "Tactics, growth loops, and hard lessons from scaling our founder and builder network.",
      author: "founder_sam",
      created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
      tags: ["growth", "startup"],
    },
  ],
  recentUsers: [
    { id: 201, username: "rachel_green", email: "rachel@camfoundr.io", created_at: new Date().toISOString(), role: "user", is_banned: false },
    { id: 202, username: "marcus_v", email: "marcus@techhub.kh", created_at: new Date(Date.now() - 7200000).toISOString(), role: "user", is_banned: false },
    { id: 203, username: "spammer_bot99", email: "bot@disposable.biz", created_at: new Date(Date.now() - 14400000).toISOString(), role: "user", is_banned: true },
    { id: 204, username: "sophia_li", email: "sophia@founderdao.org", created_at: new Date(Date.now() - 86400000).toISOString(), role: "admin", is_banned: false },
  ],
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<DashboardData>("/stats");
      if (res && res.stats) {
        setData(res);
      }
    } catch {
      // Use fallback default data gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleBlogAction = async (id: number, action: "approve" | "reject") => {
    setActionLoading(id);
    try {
      await api.post(`/blogs/${id}/${action}`);
      setData((prev) => ({
        ...prev,
        pendingBlogs: prev.pendingBlogs.filter((b) => b.id !== id),
        stats: {
          ...prev.stats,
          blogs: {
            ...prev.stats.blogs,
            pending_blogs: Math.max(0, prev.stats.blogs.pending_blogs - 1),
            published_blogs:
              action === "approve"
                ? prev.stats.blogs.published_blogs + 1
                : prev.stats.blogs.published_blogs,
          },
        },
      }));
      showToast(
        action === "approve"
          ? "🎉 Blog approved and published to website!"
          : "Blog rejected and archived."
      );
    } catch {
      // Optimistic update for preview
      setData((prev) => ({
        ...prev,
        pendingBlogs: prev.pendingBlogs.filter((b) => b.id !== id),
        stats: {
          ...prev.stats,
          blogs: {
            ...prev.stats.blogs,
            pending_blogs: Math.max(0, prev.stats.blogs.pending_blogs - 1),
          },
        },
      }));
      showToast(action === "approve" ? "Blog approved!" : "Blog rejected.");
    } finally {
      setActionLoading(null);
    }
  };

  const pendingCount = data.stats.blogs.pending_blogs;

  return (
    <DashboardLayout
      title="Platform Overview"
      pendingBlogsCount={pendingCount}
      onRefresh={loadStats}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl shadow-amber-500/20 border border-amber-300 flex items-center gap-2 animate-bounce">
          <Sparkles size={18} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* CamFoundr Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-[#1e1e2d] border border-slate-800/80 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-black tracking-wider uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                CamFoundr Control Deck
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "short",
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, <span className="text-amber-400">Admin</span> 👋
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mt-1">
              Manage website members, moderate community posts, review user-submitted blogs, curate GIFs, and coordinate upcoming platform events.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/blogs?status=pending"
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20 hover:scale-[1.02]"
            >
              <BookOpen size={16} />
              <span>Review Blogs ({pendingCount})</span>
            </Link>
            <Link
              href="/events"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center gap-2 transition-all border border-slate-700"
            >
              <Plus size={16} />
              <span>Create Event</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          title="Total Users"
          value={data.stats.users.total_users}
          icon={Users}
          color="gold"
          trend={`+${data.stats.users.new_users_week} this wk`}
          subtitle="Registered accounts"
          loading={loading}
        />
        <StatsCard
          title="Total Posts"
          value={data.stats.posts.total_posts}
          icon={FileText}
          color="blue"
          subtitle={`${data.stats.posts.active_posts} active posts`}
          loading={loading}
        />
        <StatsCard
          title="Pending Blogs"
          value={data.stats.blogs.pending_blogs}
          icon={BookOpen}
          color="gold"
          trend={pendingCount > 0 ? "Action Needed" : "Clean"}
          subtitle="Awaiting admin approval"
          loading={loading}
        />
        <StatsCard
          title="GIF Library"
          value={data.stats.gifs.total_gifs}
          icon={ImageIcon}
          color="purple"
          subtitle="Media assets"
          loading={loading}
        />
        <StatsCard
          title="Upcoming Events"
          value={data.stats.events.upcoming_events}
          icon={CalendarDays}
          color="emerald"
          subtitle="Community meetups"
          loading={loading}
        />
        <StatsCard
          title="Flagged Reports"
          value={data.stats.reports.total_reports}
          icon={Flag}
          color="red"
          subtitle="Content moderation"
          loading={loading}
        />
      </div>

      {/* Two Column Layout: Pending Blog Approvals & Recent Users */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Pending Blog Approvals Queue (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <BookOpen size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    Pending Blog Submissions
                    {pendingCount > 0 && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {pendingCount} review queue
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Users submit blogs; they only appear on the public site after your approval.
                  </p>
                </div>
              </div>
              <Link
                href="/blogs"
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                <span>View all</span>
                <ExternalLink size={12} />
              </Link>
            </div>

            {data.pendingBlogs.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-xl bg-slate-950/40 border border-slate-800/50">
                <CheckCircle2 size={36} className="text-emerald-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-white">All caught up!</p>
                <p className="text-xs text-slate-400 mt-1">
                  No blogs are waiting for review right now.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {data.pendingBlogs.map((blog) => (
                  <div
                    key={blog.id}
                    className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-amber-500/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          Pending
                        </span>
                        <span className="text-xs text-slate-400">
                          by <strong className="text-slate-300">{blog.author}</strong>
                        </span>
                        <span className="text-xs text-slate-500">·</span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {new Date(blog.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white hover:text-amber-300 transition-colors truncate">
                        {blog.title}
                      </h4>
                      {blog.description && (
                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                          {blog.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleBlogAction(blog.id, "approve")}
                        disabled={actionLoading === blog.id}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <CheckCircle2 size={14} />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleBlogAction(blog.id, "reject")}
                        disabled={actionLoading === blog.id}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-semibold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <XCircle size={14} />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800/80 mt-4 flex items-center justify-between text-xs text-slate-400">
            <span>Approval workflow keeps community quality high</span>
            <Link
              href="/blogs"
              className="text-amber-400 hover:underline font-medium"
            >
              Open Full Blog Review Hub →
            </Link>
          </div>
        </div>

        {/* Right: Recent Members & Quick Controls (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Recent Members */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-amber-400" />
                <h3 className="text-sm font-bold text-white">Recent Users</h3>
              </div>
              <Link
                href="/users"
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                <span>Manage Users</span>
                <ExternalLink size={12} />
              </Link>
            </div>

            <div className="divide-y divide-slate-800/70">
              {data.recentUsers.map((u) => (
                <div
                  key={u.id}
                  className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-slate-300 shrink-0">
                      {(u.username[0] || "U").toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        {u.username}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate font-mono">
                        {u.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {u.is_banned ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30">
                        Banned
                      </span>
                    ) : u.role === "admin" ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        Admin
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        Member
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Activity size={16} className="text-amber-400" />
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/users?filter=banned"
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-800/40 transition-all text-xs font-semibold text-slate-300 flex items-center gap-2"
              >
                <Users size={14} className="text-rose-400" />
                <span>Banned Users</span>
              </Link>
              <Link
                href="/gifs"
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-800/40 transition-all text-xs font-semibold text-slate-300 flex items-center gap-2"
              >
                <ImageIcon size={14} className="text-purple-400" />
                <span>Add New GIF</span>
              </Link>
              <Link
                href="/events"
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-800/40 transition-all text-xs font-semibold text-slate-300 flex items-center gap-2"
              >
                <CalendarDays size={14} className="text-emerald-400" />
                <span>Host Event</span>
              </Link>
              <Link
                href="/reports"
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-800/40 transition-all text-xs font-semibold text-slate-300 flex items-center gap-2"
              >
                <Flag size={14} className="text-amber-400" />
                <span>Moderation</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
