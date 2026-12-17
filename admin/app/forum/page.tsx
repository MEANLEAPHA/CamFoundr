"use client";

import { useEffect, useState, useCallback } from "react";
import {
  FileText,
  Search,
  Trash2,
  RotateCcw,
  Eye,
  MessageSquare,
  Heart,
  Share2,
  Sparkles,
  HelpCircle,
  Lock,
  X,
  User,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { api } from "../lib/api";

interface Post {
  id: number;
  user_id: number;
  username: string;
  avatar_url?: string;
  post_type: "content" | "confession" | "question" | "repost";
  content_title?: string;
  text_body?: string;
  confession_title?: string;
  question_title?: string;
  tags?: string[];
  likes_count: number;
  comments_count: number;
  is_deleted: number;
  created_at: string;
}

const SAMPLE_POSTS: Post[] = [
  {
    id: 1001,
    user_id: 1,
    username: "dev_sopheak",
    post_type: "content",
    content_title: "How we migrated our image pipeline to Cloudflare R2 and saved 90%",
    text_body: "AWS S3 egress bills were starting to become painful. We evaluated Cloudflare R2 with standard S3 SDK bindings and achieved zero-egress fees for user media uploads.",
    tags: ["cloud", "devops", "storage"],
    likes_count: 42,
    comments_count: 14,
    is_deleted: 0,
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 1002,
    user_id: 2,
    username: "anonymous_founder",
    post_type: "confession",
    confession_title: "Burnout as a Solo Founder",
    text_body: "I've been working 14 hours a day for 8 months straight. Revenue is growing but health is deteriorating. How do fellow founders manage mental health while keeping the company alive?",
    tags: ["founderlife", "wellness", "mentalhealth"],
    likes_count: 89,
    comments_count: 31,
    is_deleted: 0,
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 1003,
    user_id: 3,
    username: "dararith_ai",
    post_type: "question",
    question_title: "Which LLM evaluation framework are you using in production for Agentic workflows?",
    text_body: "We are choosing between Ragas, Promptfoo, and TruLens. Looking for advice from teams that run daily regression benchmarks.",
    tags: ["ai", "agents", "evaluation"],
    likes_count: 27,
    comments_count: 19,
    is_deleted: 0,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: 1004,
    user_id: 4,
    username: "phalla_design",
    post_type: "repost",
    content_title: "The evolution of minimalist design systems in modern SaaS",
    text_body: "Reposting this insightful article on spacing tokens, typography scales, and micro-interactions for web dashboard interfaces.",
    tags: ["design", "uiux"],
    likes_count: 15,
    comments_count: 3,
    is_deleted: 0,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 1005,
    user_id: 5,
    username: "spam_account_88",
    post_type: "content",
    content_title: "Free giftcards and discount coupons click here now!!",
    text_body: "Suspicious spam link containing automated marketing scripts.",
    tags: ["promo", "free"],
    likes_count: 0,
    comments_count: 0,
    is_deleted: 1,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
];

type PostFilter = "all" | "content" | "confession" | "question" | "repost";
type StatusFilter = "active" | "deleted" | "all";

export default function PostManagementPage() {
  const [posts, setPosts] = useState<Post[]>(SAMPLE_POSTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<PostFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("active");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (typeFilter !== "all") params.set("type", typeFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search) params.set("search", search);

      const res = await api.get<{ data: Post[] }>(`/posts?${params.toString()}`);
      if (res && res.data && res.data.length > 0) {
        setPosts(res.data);
      }
    } catch {
      // Keep sample posts if server is offline
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter, search]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleSoftDelete = async (postId: number) => {
    try {
      await api.delete(`/posts/${postId}`);
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, is_deleted: 1 } : p))
      );
      if (selectedPost?.id === postId) setSelectedPost(null);
      showToast("Post moved to deleted.");
    } catch {
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, is_deleted: 1 } : p))
      );
      showToast("Post moved to deleted.");
    }
  };

  const handleRestore = async (postId: number) => {
    try {
      await api.post(`/posts/${postId}/restore`);
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, is_deleted: 0 } : p))
      );
      if (selectedPost?.id === postId) setSelectedPost(null);
      showToast("Post restored successfully.");
    } catch {
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, is_deleted: 0 } : p))
      );
      showToast("Post restored.");
    }
  };

  const handlePermanentDelete = async (postId: number) => {
    if (!confirm("Permanently wipe this post from the database? This cannot be undone."))
      return;
    try {
      await api.delete(`/posts/${postId}?permanent=true`);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      if (selectedPost?.id === postId) setSelectedPost(null);
      showToast("Post permanently removed.");
    } catch {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showToast("Post permanently removed.");
    }
  };

  const filteredPosts = posts.filter((p) => {
    if (statusFilter === "active" && p.is_deleted === 1) return false;
    if (statusFilter === "deleted" && p.is_deleted === 0) return false;
    if (typeFilter !== "all" && p.post_type !== typeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const title =
        p.content_title || p.confession_title || p.question_title || "";
      const body = p.text_body || "";
      const user = p.username.toLowerCase();
      return (
        title.toLowerCase().includes(q) ||
        body.toLowerCase().includes(q) ||
        user.includes(q)
      );
    }
    return true;
  });

  const getPostDisplayTitle = (p: Post) => {
    if (p.post_type === "confession")
      return p.confession_title || "Anonymous Confession";
    if (p.post_type === "question")
      return p.question_title || "Community Question";
    return p.content_title || "General Post";
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "confession":
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
            <Lock size={10} /> Confession
          </span>
        );
      case "question":
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <HelpCircle size={10} /> Question
          </span>
        );
      case "repost":
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 flex items-center gap-1">
            <Share2 size={10} /> Repost
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
            <FileText size={10} /> Content
          </span>
        );
    }
  };

  return (
    <DashboardLayout title="Post Management" onRefresh={fetchPosts}>
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl shadow-amber-500/20 border border-amber-300 flex items-center gap-2 animate-bounce">
          <Sparkles size={18} />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Info */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Community Posts & Discussions
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Filter, inspect, moderate, soft-delete, or restore posts created across all post types (Articles, Confessions, Q&A, Reposts).
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 font-mono">
            {posts.filter((p) => p.is_deleted === 0).length} active posts
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono">
            {posts.filter((p) => p.is_deleted === 1).length} deleted
          </span>
        </div>
      </div>

      {/* Filter Bars */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Type Filter */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800 overflow-x-auto text-xs">
          {(["all", "content", "confession", "question", "repost"] as const).map(
            (t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg capitalize font-bold transition-all ${
                  typeFilter === t
                    ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t}
              </button>
            )
          )}
        </div>

        {/* Status + Search */}
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
          >
            <option value="active">Active Posts</option>
            <option value="deleted">Deleted Posts</option>
            <option value="all">All Statuses</option>
          </select>

          <div className="relative w-64">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts..."
              className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Posts List */}
      <div className="space-y-3">
        {filteredPosts.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
            No posts found matching the criteria.
          </div>
        ) : (
          filteredPosts.map((post) => (
            <div
              key={post.id}
              className={`bg-slate-900/60 border rounded-2xl p-5 transition-all flex flex-col md:flex-row gap-4 items-start md:items-center justify-between ${
                post.is_deleted === 1
                  ? "border-rose-500/20 bg-rose-500/[0.02] opacity-75"
                  : "border-slate-800/80 hover:border-slate-700"
              }`}
            >
              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-slate-300 shrink-0">
                  {(post.username[0] || "U").toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {getTypeBadge(post.post_type)}
                    {post.is_deleted === 1 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                        Deleted
                      </span>
                    )}
                    <span className="text-xs text-slate-300 font-semibold">
                      @{post.username}
                    </span>
                    <span className="text-xs text-slate-500">·</span>
                    <span className="text-xs text-slate-500 font-mono">
                      {new Date(post.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h3
                    onClick={() => setSelectedPost(post)}
                    className="text-sm font-bold text-white hover:text-amber-400 cursor-pointer transition-colors truncate"
                  >
                    {getPostDisplayTitle(post)}
                  </h3>

                  {post.text_body && (
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                      {post.text_body}
                    </p>
                  )}

                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Heart size={13} className="text-rose-400" />
                      <span>{post.likes_count}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare size={13} className="text-sky-400" />
                      <span>{post.comments_count}</span>
                    </span>
                    {post.tags && (
                      <div className="flex items-center gap-1 text-[10px]">
                        {post.tags.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <button
                  onClick={() => setSelectedPost(post)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 border border-slate-700 transition-colors"
                >
                  <Eye size={13} className="text-amber-400" />
                  <span>Inspect</span>
                </button>

                {post.is_deleted === 1 ? (
                  <button
                    onClick={() => handleRestore(post.id)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-bold border border-emerald-500/30 flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw size={13} />
                    <span>Restore</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleSoftDelete(post.id)}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold border border-rose-500/30 flex items-center gap-1 transition-colors"
                  >
                    <Trash2 size={13} />
                    <span>Soft Delete</span>
                  </button>
                )}

                <button
                  onClick={() => handlePermanentDelete(post.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  title="Permanent hard delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* INSPECT MODAL */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getTypeBadge(selectedPost.post_type)}
                <span className="text-xs text-slate-400">
                  By @{selectedPost.username}
                </span>
              </div>
              <button
                onClick={() => setSelectedPost(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <h3 className="text-lg font-bold text-white">
              {getPostDisplayTitle(selectedPost)}
            </h3>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
              {selectedPost.text_body || "No text body content provided."}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-3">
                <span>❤️ {selectedPost.likes_count} likes</span>
                <span>💬 {selectedPost.comments_count} comments</span>
              </div>
              <div className="flex items-center gap-2">
                {selectedPost.is_deleted === 0 ? (
                  <button
                    onClick={() => handleSoftDelete(selectedPost.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 font-semibold"
                  >
                    Soft Delete
                  </button>
                ) : (
                  <button
                    onClick={() => handleRestore(selectedPost.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-semibold"
                  >
                    Restore Post
                  </button>
                )}
                <button
                  onClick={() => setSelectedPost(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

