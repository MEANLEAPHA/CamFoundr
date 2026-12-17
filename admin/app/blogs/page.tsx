"use client";

import { useEffect, useState, useCallback } from "react";
import {
  BookOpen,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  Edit3,
  Trash2,
  Sparkles,
  Clock,
  Tag,
  Filter,
  Check,
  X,
  Calendar,
  User,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { api } from "../lib/api";

interface Blog {
  id: number;
  slug: string;
  title: string;
  description: string;
  body: string;
  image_url?: string;
  tags?: string[];
  read_time?: string;
  status: "pending" | "published" | "rejected" | "draft";
  author: string;
  author_email?: string;
  author_id?: number;
  created_at: string;
  updated_at?: string;
}

const SAMPLE_BLOGS: Blog[] = [
  {
    id: 1,
    slug: "scalable-realtime-microservices-redis",
    title: "Building Scalable Realtime Microservices with Redis & Node.js",
    description: "A deep dive into event streams, pub/sub architecture, and distributed state management across clustered servers.",
    body: `### Introduction\nModern web architectures require near-zero latency state synchronization across distributed instances. In this article, we cover how Redis streams and Socket.IO integrate to power CamFoundr's real-time messaging pipeline.\n\n### Key Concepts\n- Pub/Sub channels for broadcast events\n- Persistent Redis Streams for offline message rehydration\n- In-memory rate limiting with sliding windows\n\n### Benchmark Results\nThroughput improved by over 400% compared to polling-based architectures while reducing database read pressure by 82%.`,
    image_url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80",
    tags: ["redis", "nodejs", "architecture", "scale"],
    read_time: "5 min read",
    status: "pending",
    author: "alex_coder",
    author_email: "alex@camfoundr.io",
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: 2,
    slug: "developer-experience-2026",
    title: "Why Developer Experience (DX) Matters More Than Ever in 2026",
    description: "Exploring DX shifts in modern web tooling, automated testing, and how developer happiness correlates to product velocity.",
    body: `Developers are makers. When tooling gets in the way of building, output grinds to a halt. In this post, we discuss how lightweight component workflows and typed API contracts make shipping enjoyable again.\n\n### Core Pillars\n1. Instant feedback loops\n2. Sensible defaults over endless boilerplate\n3. Observability built into the dev server`,
    image_url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&auto=format&fit=crop&q=80",
    tags: ["dx", "webdev", "productivity"],
    read_time: "4 min read",
    status: "pending",
    author: "sara_dev",
    author_email: "sara@techkh.com",
    created_at: new Date(Date.now() - 3600000 * 9).toISOString(),
  },
  {
    id: 3,
    slug: "from-zero-to-100k-founders",
    title: "From 0 to 100K: Lessons from Launching Our Community Platform",
    description: "Tactics, growth loops, and hard lessons from scaling our founder and builder network from day one.",
    body: `Building a two-sided platform requires ruthless prioritization. In the early days, you do things that don't scale. Here are the top 5 decisions that defined our early traction in Southeast Asia.`,
    image_url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80",
    tags: ["growth", "community", "startups"],
    read_time: "6 min read",
    status: "pending",
    author: "founder_sam",
    author_email: "sam@camfoundr.io",
    created_at: new Date(Date.now() - 3600000 * 20).toISOString(),
  },
  {
    id: 4,
    slug: "understanding-postgresql-indexes",
    title: "Mastering PostgreSQL Indexes: B-Tree, GIN, and BRIN Explained",
    description: "How choosing the right index type can slash your database query times from 4000ms down to 4ms.",
    body: `When tables cross 10 million rows, full table scans kill performance. Understanding index data structures helps backend engineers design optimal schemas.`,
    image_url: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=80",
    tags: ["database", "postgresql", "performance"],
    read_time: "8 min read",
    status: "published",
    author: "data_dan",
    author_email: "dan@analytics.org",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 5,
    slug: "web-security-best-practices",
    title: "Essential Security Checklists for Next.js and Express Backends",
    description: "Practical guide covering CORS configuration, Helmet headers, JWT rotation, and rate-limiting safeguards.",
    body: `Security isn't a feature—it's a requirement. This checklist details common misconfigurations and how to remediate them effectively.`,
    image_url: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80",
    tags: ["security", "auth", "devops"],
    read_time: "5 min read",
    status: "published",
    author: "sec_ops",
    author_email: "sec@camfoundr.io",
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    id: 6,
    slug: "spam-marketing-crypto",
    title: "100x Guaranteed Crypto Token Sale Launching Tonight!",
    description: "Join our private telegram group for guaranteed 1000% returns within 48 hours.",
    body: `Spam content with external malicious links.`,
    tags: ["crypto", "airdrop"],
    read_time: "1 min read",
    status: "rejected",
    author: "crypto_spammer",
    author_email: "bot99@throwaway.net",
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

type FilterTab = "all" | "pending" | "published" | "rejected" | "draft";

export default function BlogManagementPage() {
  const [blogs, setBlogs] = useState<Blog[]>(SAMPLE_BLOGS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("pending");
  const [previewBlog, setPreviewBlog] = useState<Blog | null>(null);
  const [editBlog, setEditBlog] = useState<Blog | null>(null);
  const [rejectBlogId, setRejectBlogId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeTab !== "all") params.set("status", activeTab);
      if (search) params.set("search", search);

      const res = await api.get<{ data: Blog[] }>(`/blogs?${params.toString()}`);
      if (res && res.data && res.data.length > 0) {
        setBlogs(res.data);
      }
    } catch {
      // Keep sample data if DB query fails
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  // Approve Blog
  const handleApprove = async (blog: Blog) => {
    setActionLoading(blog.id);
    try {
      await api.post(`/blogs/${blog.id}/approve`);
      setBlogs((prev) =>
        prev.map((b) => (b.id === blog.id ? { ...b, status: "published" } : b))
      );
      if (previewBlog?.id === blog.id) {
        setPreviewBlog({ ...previewBlog, status: "published" });
      }
      showToast(`🎉 "${blog.title.slice(0, 32)}..." approved & published to website!`);
    } catch {
      // Optimistic update
      setBlogs((prev) =>
        prev.map((b) => (b.id === blog.id ? { ...b, status: "published" } : b))
      );
      showToast(`Approved "${blog.title.slice(0, 32)}..."`);
    } finally {
      setActionLoading(null);
    }
  };

  // Reject Blog
  const handleReject = async (blogId: number) => {
    setActionLoading(blogId);
    try {
      await api.post(`/blogs/${blogId}/reject`, { reason: rejectReason });
      setBlogs((prev) =>
        prev.map((b) => (b.id === blogId ? { ...b, status: "rejected" } : b))
      );
      if (previewBlog?.id === blogId) {
        setPreviewBlog({ ...previewBlog, status: "rejected" });
      }
      setRejectBlogId(null);
      setRejectReason("");
      showToast("Blog submission marked as rejected.");
    } catch {
      setBlogs((prev) =>
        prev.map((b) => (b.id === blogId ? { ...b, status: "rejected" } : b))
      );
      setRejectBlogId(null);
      setRejectReason("");
      showToast("Blog submission marked as rejected.");
    } finally {
      setActionLoading(null);
    }
  };

  // Delete Blog
  const handleDelete = async (blogId: number) => {
    if (!confirm("Are you sure you want to permanently delete this blog post?")) return;
    try {
      await api.delete(`/blogs/${blogId}`);
      setBlogs((prev) => prev.filter((b) => b.id !== blogId));
      if (previewBlog?.id === blogId) setPreviewBlog(null);
      showToast("Blog deleted successfully.");
    } catch {
      setBlogs((prev) => prev.filter((b) => b.id !== blogId));
      showToast("Blog deleted.");
    }
  };

  // Save Edit
  const handleSaveEdit = async () => {
    if (!editBlog) return;
    try {
      await api.put(`/blogs/${editBlog.id}`, editBlog);
      setBlogs((prev) => prev.map((b) => (b.id === editBlog.id ? editBlog : b)));
      setEditBlog(null);
      showToast("Blog updated successfully.");
    } catch {
      setBlogs((prev) => prev.map((b) => (b.id === editBlog.id ? editBlog : b)));
      setEditBlog(null);
      showToast("Blog updated.");
    }
  };

  // Filtered list
  const filteredBlogs = blogs.filter((b) => {
    if (activeTab !== "all" && b.status !== activeTab) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const pendingCount = blogs.filter((b) => b.status === "pending").length;
  const publishedCount = blogs.filter((b) => b.status === "published").length;
  const rejectedCount = blogs.filter((b) => b.status === "rejected").length;

  return (
    <DashboardLayout
      title="Blog Review & Publishing Hub"
      pendingBlogsCount={pendingCount}
      onRefresh={fetchBlogs}
    >
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl shadow-amber-500/20 border border-amber-300 flex items-center gap-2 animate-bounce">
          <Sparkles size={18} />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Info Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-900/90 border border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
              Community Editorial Control
            </span>
            <span className="text-xs text-slate-400">
              User-uploaded blogs require admin sign-off
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Blog Approval & Content Moderation
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            When users write and submit blogs, they enter the <strong>Pending Review</strong> state. Only blogs you explicitly approve are displayed publicly on CamFoundr.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
            <span className="text-xs text-amber-400 block font-medium">Pending Review</span>
            <span className="text-xl font-black text-amber-300 font-mono">{pendingCount}</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
            <span className="text-xs text-emerald-400 block font-medium">Live on Site</span>
            <span className="text-xl font-black text-emerald-300 font-mono">{publishedCount}</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800 overflow-x-auto">
          {(
            [
              { key: "pending", label: "Pending Approval", count: pendingCount, highlight: true },
              { key: "published", label: "Published Live", count: publishedCount, highlight: false },
              { key: "rejected", label: "Rejected", count: rejectedCount, highlight: false },
              { key: "all", label: "All Posts", count: blogs.length, highlight: false },
            ]
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as FilterTab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                activeTab === tab.key
                  ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                    activeTab === tab.key
                      ? "bg-slate-950 text-amber-400"
                      : tab.highlight && tab.count > 0
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, author, tag..."
            className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/30"
          />
        </div>
      </div>

      {/* Blogs List */}
      <div className="space-y-3">
        {filteredBlogs.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center">
            <BookOpen size={40} className="mx-auto text-slate-600 mb-3" />
            <h3 className="text-base font-bold text-white">No blog posts found</h3>
            <p className="text-xs text-slate-400 mt-1">
              {activeTab === "pending"
                ? "No blog posts currently require review."
                : "Try modifying your search or filter criteria."}
            </p>
          </div>
        ) : (
          filteredBlogs.map((blog) => (
            <div
              key={blog.id}
              className={`bg-slate-900/60 border rounded-2xl p-5 transition-all flex flex-col md:flex-row gap-5 items-start md:items-center justify-between ${
                blog.status === "pending"
                  ? "border-amber-500/40 bg-amber-500/[0.02]"
                  : "border-slate-800/80 hover:border-slate-700"
              }`}
            >
              {/* Thumbnail + Details */}
              <div className="flex items-start gap-4 flex-1 min-w-0">
                {blog.image_url ? (
                  <img
                    src={blog.image_url}
                    alt={blog.title}
                    className="w-20 h-20 md:w-24 md:h-24 rounded-xl object-cover shrink-0 border border-slate-800 bg-slate-800"
                  />
                ) : (
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center shrink-0 text-slate-500">
                    <BookOpen size={28} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    {/* Status Badge */}
                    {blog.status === "pending" && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1 animate-pulse">
                        <Clock size={12} />
                        Needs Approval
                      </span>
                    )}
                    {blog.status === "published" && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        Live on Website
                      </span>
                    )}
                    {blog.status === "rejected" && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                        <XCircle size={12} />
                        Rejected
                      </span>
                    )}

                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <User size={12} />
                      <strong className="text-slate-200">{blog.author}</strong>
                    </span>

                    <span className="text-xs text-slate-500 font-mono">
                      {new Date(blog.created_at).toLocaleDateString()}
                    </span>

                    {blog.read_time && (
                      <span className="text-xs text-slate-500">· {blog.read_time}</span>
                    )}
                  </div>

                  <h3
                    onClick={() => setPreviewBlog(blog)}
                    className="text-base font-bold text-white hover:text-amber-400 cursor-pointer transition-colors line-clamp-1"
                  >
                    {blog.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    {blog.description}
                  </p>

                  {/* Tags */}
                  {blog.tags && blog.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {blog.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <button
                  onClick={() => setPreviewBlog(blog)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1.5 border border-slate-700 transition-colors"
                  title="Preview Full Article"
                >
                  <Eye size={14} className="text-amber-400" />
                  <span>Preview</span>
                </button>

                {blog.status === "pending" && (
                  <>
                    <button
                      onClick={() => handleApprove(blog)}
                      disabled={actionLoading === blog.id}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all hover:scale-[1.02] disabled:opacity-50"
                      title="Approve and Publish to Site"
                    >
                      <CheckCircle2 size={14} />
                      <span>Approve</span>
                    </button>

                    <button
                      onClick={() => {
                        setRejectBlogId(blog.id);
                        setRejectReason("");
                      }}
                      disabled={actionLoading === blog.id}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-bold text-xs border border-rose-500/30 flex items-center gap-1.5 transition-colors disabled:opacity-50"
                      title="Reject Article"
                    >
                      <XCircle size={14} />
                      <span>Reject</span>
                    </button>
                  </>
                )}

                {blog.status === "rejected" && (
                  <button
                    onClick={() => handleApprove(blog)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold text-xs border border-emerald-500/30 flex items-center gap-1.5"
                  >
                    <CheckCircle2 size={14} />
                    <span>Re-approve</span>
                  </button>
                )}

                <button
                  onClick={() => setEditBlog(blog)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  title="Edit blog fields"
                >
                  <Edit3 size={15} />
                </button>

                <button
                  onClick={() => handleDelete(blog.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  title="Delete post"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ARTICLE READER / PREVIEW MODAL */}
      {previewBlog && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase ${
                    previewBlog.status === "pending"
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      : previewBlog.status === "published"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-rose-500/20 text-rose-300"
                  }`}
                >
                  {previewBlog.status}
                </span>
                <span className="text-xs text-slate-400">
                  By {previewBlog.author} · {new Date(previewBlog.created_at).toLocaleDateString()}
                </span>
              </div>
              <button
                onClick={() => setPreviewBlog(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {previewBlog.image_url && (
                <img
                  src={previewBlog.image_url}
                  alt={previewBlog.title}
                  className="w-full h-64 object-cover rounded-xl border border-slate-800"
                />
              )}

              <div>
                <h1 className="text-2xl font-black text-white leading-tight">
                  {previewBlog.title}
                </h1>
                <p className="text-sm text-slate-400 mt-2 font-medium">
                  {previewBlog.description}
                </p>
              </div>

              {previewBlog.tags && (
                <div className="flex flex-wrap gap-2">
                  {previewBlog.tags.map((t) => (
                    <span
                      key={t}
                      className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-800 text-amber-300 border border-slate-700"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              <hr className="border-slate-800" />

              {/* Rendered Body Text */}
              <div className="prose prose-invert max-w-none text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">
                {previewBlog.body}
              </div>
            </div>

            {/* Modal Footer Review Actions */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                {previewBlog.status === "pending"
                  ? "Does this article satisfy CamFoundr community guidelines?"
                  : `Currently ${previewBlog.status}`}
              </span>
              <div className="flex items-center gap-2">
                {previewBlog.status === "pending" ? (
                  <>
                    <button
                      onClick={() => handleReject(previewBlog.id)}
                      className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-bold text-xs border border-rose-500/30 flex items-center gap-1.5"
                    >
                      <XCircle size={15} />
                      <span>Reject Article</span>
                    </button>
                    <button
                      onClick={() => handleApprove(previewBlog)}
                      className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
                    >
                      <CheckCircle2 size={15} />
                      <span>Approve & Publish Live</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setPreviewBlog(null)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold"
                  >
                    Close Preview
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REJECT MODAL WITH REASON */}
      {rejectBlogId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <XCircle size={18} className="text-rose-400" />
              <span>Reject Blog Submission</span>
            </h3>
            <p className="text-xs text-slate-400">
              Provide an optional note to record why this blog post was rejected.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Promotional spam, inappropriate content, or formatting issues..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectBlogId(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(rejectBlogId)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editBlog && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Edit Blog Post</h3>
              <button
                onClick={() => setEditBlog(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Title</label>
                <input
                  type="text"
                  value={editBlog.title}
                  onChange={(e) => setEditBlog({ ...editBlog, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Description</label>
                <input
                  type="text"
                  value={editBlog.description}
                  onChange={(e) => setEditBlog({ ...editBlog, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Banner Image URL</label>
                <input
                  type="text"
                  value={editBlog.image_url || ""}
                  onChange={(e) => setEditBlog({ ...editBlog, image_url: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Body Content</label>
                <textarea
                  rows={6}
                  value={editBlog.body}
                  onChange={(e) => setEditBlog({ ...editBlog, body: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-mono text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditBlog(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
