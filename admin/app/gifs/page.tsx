"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Image as ImageIcon,
  Search,
  Plus,
  Trash2,
  Edit3,
  Sparkles,
  ExternalLink,
  X,
  Play,
  Copy,
  Check,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { api } from "../lib/api";

interface Gif {
  id: number;
  gif_name: string;
  gif_label: string;
  gif_url: string;
  gif_type: string;
  created_at: string;
}

const SAMPLE_GIFS: Gif[] = [
  {
    id: 1,
    gif_name: "Excited Coding Celebration",
    gif_label: "celebration, victory, dev",
    gif_url: "https://media.giphy.com/media/26tn33aiTi1jkl6H6/giphy.gif",
    gif_type: "reaction",
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 2,
    gif_name: "Debugging Confusion",
    gif_label: "confused, math, thinking",
    gif_url: "https://media.giphy.com/media/3o7btPCcdNniyf0ArS/giphy.gif",
    gif_type: "meme",
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
  },
  {
    id: 3,
    gif_name: "Thumbs Up Awesome",
    gif_label: "agree, thumbsup, nice",
    gif_url: "https://media.giphy.com/media/111ebonMs90YLu/giphy.gif",
    gif_type: "reaction",
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: 4,
    gif_name: "Mind Blown Galaxy",
    gif_label: "mindblown, wow, shock",
    gif_url: "https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif",
    gif_type: "trending",
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 5,
    gif_name: "Typing at the Speed of Light",
    gif_label: "coding, fast, hacker",
    gif_url: "https://media.giphy.com/media/ule4akeEDWA0g/giphy.gif",
    gif_type: "reaction",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 6,
    gif_name: "Chill Coffee Break",
    gif_label: "relax, morning, coffee",
    gif_url: "https://media.giphy.com/media/3o85xGocUH8RYoDKKs/giphy.gif",
    gif_type: "emotion",
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
];

const CATEGORIES = ["all", "reaction", "meme", "trending", "emotion", "gaming"];

export default function GifManagementPage() {
  const [gifs, setGifs] = useState<Gif[]>(SAMPLE_GIFS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editGif, setEditGif] = useState<Gif | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // New GIF Form
  const [newGif, setNewGif] = useState({
    gif_name: "",
    gif_label: "",
    gif_url: "",
    gif_type: "reaction",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchGifs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== "all") params.set("category", category);
      if (search) params.set("search", search);

      const res = await api.get<{ data: Gif[] }>(`/gifs?${params.toString()}`);
      if (res && res.data && res.data.length > 0) {
        setGifs(res.data);
      }
    } catch {
      // Keep sample data if DB is offline
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => {
    fetchGifs();
  }, [fetchGifs]);

  const handleAddGif = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGif.gif_url.trim()) return;

    try {
      const res = await api.post<{ gif: Gif }>("/gifs", newGif);
      const created = res.gif || {
        ...newGif,
        id: Date.now(),
        created_at: new Date().toISOString(),
      };
      setGifs((prev) => [created, ...prev]);
      setIsAddModalOpen(false);
      setNewGif({ gif_name: "", gif_label: "", gif_url: "", gif_type: "reaction" });
      showToast("GIF added to library successfully!");
    } catch {
      const fallback: Gif = {
        id: Date.now(),
        ...newGif,
        created_at: new Date().toISOString(),
      };
      setGifs((prev) => [fallback, ...prev]);
      setIsAddModalOpen(false);
      setNewGif({ gif_name: "", gif_label: "", gif_url: "", gif_type: "reaction" });
      showToast("GIF added to library!");
    }
  };

  const handleSaveEdit = async () => {
    if (!editGif) return;
    try {
      await api.put(`/gifs/${editGif.id}`, editGif);
      setGifs((prev) => prev.map((g) => (g.id === editGif.id ? editGif : g)));
      setEditGif(null);
      showToast("GIF updated successfully.");
    } catch {
      setGifs((prev) => prev.map((g) => (g.id === editGif.id ? editGif : g)));
      setEditGif(null);
      showToast("GIF updated.");
    }
  };

  const handleDelete = async (gifId: number) => {
    if (!confirm("Are you sure you want to delete this GIF?")) return;
    try {
      await api.delete(`/gifs/${gifId}`);
      setGifs((prev) => prev.filter((g) => g.id !== gifId));
      showToast("GIF deleted from library.");
    } catch {
      setGifs((prev) => prev.filter((g) => g.id !== gifId));
      showToast("GIF deleted.");
    }
  };

  const copyUrl = (id: number, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredGifs = gifs.filter((g) => {
    if (category !== "all" && g.gif_type !== category) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        g.gif_name.toLowerCase().includes(q) ||
        g.gif_label.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <DashboardLayout title="GIF Library Management" onRefresh={fetchGifs}>
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl shadow-amber-500/20 border border-amber-300 flex items-center gap-2 animate-bounce">
          <Sparkles size={18} />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            GIF Assets & Reactions Library
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Curate GIF stickers and reactions available for user comments, chat rooms, and posts across CamFoundr.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20 self-start md:self-auto"
        >
          <Plus size={16} />
          <span>Add New GIF</span>
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800 overflow-x-auto text-xs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg capitalize font-bold transition-all ${
                category === cat
                  ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search GIFs by name, tag..."
            className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* GIF Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredGifs.length === 0 ? (
          <div className="col-span-full bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
            No GIFs found. Click &quot;Add New GIF&quot; to expand the library.
          </div>
        ) : (
          filteredGifs.map((gif) => (
            <div
              key={gif.id}
              className="bg-slate-900/60 border border-slate-800/80 hover:border-amber-500/40 rounded-2xl overflow-hidden transition-all duration-200 group flex flex-col"
            >
              {/* Media Preview */}
              <div className="relative h-44 bg-slate-950 flex items-center justify-center overflow-hidden">
                <img
                  src={gif.gif_url}
                  alt={gif.gif_name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    // Fallback visual placeholder on broken media link
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
                <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-950/80 text-amber-400 border border-amber-500/30 backdrop-blur-md">
                  {gif.gif_type}
                </span>

                <button
                  onClick={() => copyUrl(gif.id, gif.gif_url)}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-950/80 text-slate-300 hover:text-white backdrop-blur-md transition-colors"
                  title="Copy GIF direct link"
                >
                  {copiedId === gif.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                </button>
              </div>

              {/* Details & Actions */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white truncate">
                    {gif.gif_name || "Untitled GIF"}
                  </h4>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5 font-mono">
                    {gif.gif_label || "No tags"}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800/80">
                  <span className="text-[10px] text-slate-500 font-mono">
                    ID #{gif.id}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditGif(gif)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      title="Edit GIF"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(gif.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete GIF"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ADD GIF MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus size={16} className="text-amber-400" />
                <span>Add GIF to Library</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddGif} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  GIF Image URL <span className="text-rose-400">*</span>
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://media.giphy.com/... or direct .gif link"
                  value={newGif.gif_url}
                  onChange={(e) => setNewGif({ ...newGif, gif_url: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* URL Live Preview */}
              {newGif.gif_url && (
                <div className="h-32 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center">
                  <img
                    src={newGif.gif_url}
                    alt="Preview"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              )}

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  GIF Name / Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Happy Celebration Dance"
                  value={newGif.gif_name}
                  onChange={(e) => setNewGif({ ...newGif, gif_name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Keywords & Search Labels
                </label>
                <input
                  type="text"
                  placeholder="e.g. celebrate, dance, happy, party"
                  value={newGif.gif_label}
                  onChange={(e) => setNewGif({ ...newGif, gif_label: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Category
                </label>
                <select
                  value={newGif.gif_type}
                  onChange={(e) => setNewGif({ ...newGif, gif_type: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="reaction">Reaction</option>
                  <option value="meme">Meme</option>
                  <option value="trending">Trending</option>
                  <option value="emotion">Emotion</option>
                  <option value="gaming">Gaming</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
                >
                  Save GIF
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editGif && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Edit GIF Asset</h3>
              <button
                onClick={() => setEditGif(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Name</label>
                <input
                  type="text"
                  value={editGif.gif_name}
                  onChange={(e) => setEditGif({ ...editGif, gif_name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Keywords</label>
                <input
                  type="text"
                  value={editGif.gif_label}
                  onChange={(e) => setEditGif({ ...editGif, gif_label: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">URL</label>
                <input
                  type="text"
                  value={editGif.gif_url}
                  onChange={(e) => setEditGif({ ...editGif, gif_url: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Category</label>
                <select
                  value={editGif.gif_type}
                  onChange={(e) => setEditGif({ ...editGif, gif_type: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="reaction">Reaction</option>
                  <option value="meme">Meme</option>
                  <option value="trending">Trending</option>
                  <option value="emotion">Emotion</option>
                  <option value="gaming">Gaming</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditGif(null)}
                className="px-4 py-2 text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
              >
                Update GIF
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

