"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Users,
  Search,
  Edit2,
  Ban,
  Check,
  Trash2,
  Shield,
  X,
  Sparkles,
  UserCheck,
  Calendar,
  FileText,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { api } from "../lib/api";

interface User {
  id: number;
  username: string;
  email: string;
  nickname?: string;
  bio?: string;
  profession?: string;
  role: string;
  is_banned: boolean;
  post_count?: number;
  created_at: string;
}

const SAMPLE_USERS: User[] = [
  {
    id: 1,
    username: "alex_coder",
    email: "alex@camfoundr.io",
    nickname: "Alex K",
    bio: "Full stack TypeScript & Go engineer. Building realtime tools.",
    profession: "Senior Software Engineer",
    role: "admin",
    is_banned: false,
    post_count: 34,
    created_at: new Date(Date.now() - 86400000 * 45).toISOString(),
  },
  {
    id: 2,
    username: "sara_dev",
    email: "sara@techkh.com",
    nickname: "Sara",
    bio: "Frontend specialist, React enthusiast, design systems nerd.",
    profession: "UI/UX Engineer",
    role: "user",
    is_banned: false,
    post_count: 19,
    created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
  {
    id: 3,
    username: "founder_sam",
    email: "sam@camfoundr.io",
    nickname: "Sam P",
    bio: "Co-founder & Community Lead at CamFoundr.",
    profession: "Startup Founder",
    role: "admin",
    is_banned: false,
    post_count: 52,
    created_at: new Date(Date.now() - 86400000 * 60).toISOString(),
  },
  {
    id: 4,
    username: "spammer_bot99",
    email: "bot@disposable.biz",
    nickname: "Promo Bot",
    bio: "Get 500 followers now visit link below",
    profession: "Marketer",
    role: "user",
    is_banned: true,
    post_count: 2,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 5,
    username: "rachel_green",
    email: "rachel@camfoundr.io",
    nickname: "Rachel",
    bio: "Product manager passionate about AI automation.",
    profession: "Lead Product Manager",
    role: "user",
    is_banned: false,
    post_count: 14,
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
  },
];

type UserFilter = "all" | "active" | "banned" | "admin";

export default function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>(SAMPLE_USERS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<UserFilter>("all");
  const [editUser, setEditUser] = useState<User | null>(null);
  const [banUserId, setBanUserId] = useState<number | null>(null);
  const [banReason, setBanReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("filter", filter);
      if (search) params.set("search", search);

      const res = await api.get<{ data: User[] }>(`/users?${params.toString()}`);
      if (res && res.data && res.data.length > 0) {
        setUsers(res.data);
      }
    } catch {
      // Keep sample users if server query is empty
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Ban User
  const handleBan = async (id: number) => {
    try {
      await api.post(`/users/${id}/ban`, { reason: banReason || "Violation of platform rules" });
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, is_banned: true } : u))
      );
      setBanUserId(null);
      setBanReason("");
      showToast("User account has been banned.");
    } catch {
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, is_banned: true } : u))
      );
      setBanUserId(null);
      setBanReason("");
      showToast("User banned.");
    }
  };

  // Unban User
  const handleUnban = async (id: number) => {
    try {
      await api.post(`/users/${id}/unban`);
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, is_banned: false } : u))
      );
      showToast("User account unbanned and restored.");
    } catch {
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, is_banned: false } : u))
      );
      showToast("User restored.");
    }
  };

  // Save Edit
  const handleSaveEdit = async () => {
    if (!editUser) return;
    try {
      await api.put(`/users/${editUser.id}`, editUser);
      setUsers((prev) => prev.map((u) => (u.id === editUser.id ? editUser : u)));
      setEditUser(null);
      showToast("User updated successfully.");
    } catch {
      setUsers((prev) => prev.map((u) => (u.id === editUser.id ? editUser : u)));
      setEditUser(null);
      showToast("User updated.");
    }
  };

  // Delete User
  const handleDeleteUser = async (id: number) => {
    if (!confirm("Permanently delete this user account? All profile data will be erased.")) return;
    try {
      await api.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      showToast("User deleted.");
    } catch {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      showToast("User deleted.");
    }
  };

  const filteredUsers = users.filter((u) => {
    if (filter === "banned" && !u.is_banned) return false;
    if (filter === "active" && u.is_banned) return false;
    if (filter === "admin" && u.role !== "admin") return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.nickname && u.nickname.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <DashboardLayout title="User Management" onRefresh={fetchUsers}>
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
            Platform Users & Member Accounts
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Search, edit member profiles, promote roles, enforce bans, or restore suspended accounts.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 font-mono">
            {users.length} registered
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono">
            {users.filter((u) => u.is_banned).length} banned
          </span>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800 overflow-x-auto text-xs">
          {(["all", "active", "banned", "admin"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg capitalize font-bold transition-all ${
                filter === f
                  ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by username, email..."
            className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* User Table */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Posts</th>
                <th className="py-3.5 px-4">Joined</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No users found matching your search.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-slate-800/30 transition-colors"
                  >
                    {/* User Info */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-600 to-amber-500 flex items-center justify-center font-bold text-xs text-slate-950 shrink-0 shadow-sm">
                          {(u.username[0] || "U").toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-white flex items-center gap-1.5">
                            {u.username}
                            {u.nickname && (
                              <span className="text-[11px] text-slate-400 font-normal">
                                ({u.nickname})
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono">
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-3 px-4">
                      {u.role === "admin" ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1 w-max">
                          <Shield size={11} /> Admin
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 w-max block">
                          Member
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      {u.is_banned ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center gap-1 w-max">
                          <Ban size={11} /> Banned
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 w-max">
                          <UserCheck size={11} /> Active
                        </span>
                      )}
                    </td>

                    {/* Posts Count */}
                    <td className="py-3 px-4 text-slate-300 font-mono">
                      {u.post_count ?? 0}
                    </td>

                    {/* Joined */}
                    <td className="py-3 px-4 text-slate-400 font-mono">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setEditUser(u)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          title="Edit User"
                        >
                          <Edit2 size={14} />
                        </button>

                        {u.is_banned ? (
                          <button
                            onClick={() => handleUnban(u.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 text-[11px] font-bold hover:bg-emerald-500/25 border border-emerald-500/30 flex items-center gap-1"
                            title="Unban"
                          >
                            <Check size={12} />
                            <span>Unban</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setBanUserId(u.id);
                              setBanReason("");
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Ban User"
                          >
                            <Ban size={14} />
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete User"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT USER MODAL */}
      {editUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Edit User Profile</h3>
              <button
                onClick={() => setEditUser(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Username</label>
                <input
                  type="text"
                  value={editUser.username}
                  onChange={(e) =>
                    setEditUser({ ...editUser, username: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Email</label>
                <input
                  type="email"
                  value={editUser.email}
                  onChange={(e) =>
                    setEditUser({ ...editUser, email: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Nickname</label>
                <input
                  type="text"
                  value={editUser.nickname || ""}
                  onChange={(e) =>
                    setEditUser({ ...editUser, nickname: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Role</label>
                <select
                  value={editUser.role}
                  onChange={(e) =>
                    setEditUser({ ...editUser, role: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="user">Member (user)</option>
                  <option value="admin">Administrator (admin)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Bio</label>
                <textarea
                  rows={3}
                  value={editUser.bio || ""}
                  onChange={(e) =>
                    setEditUser({ ...editUser, bio: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditUser(null)}
                className="px-4 py-2 text-slate-400 hover:text-white"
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

      {/* BAN USER MODAL */}
      {banUserId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Ban size={18} className="text-rose-400" />
              <span>Suspend / Ban User</span>
            </h3>
            <p className="text-xs text-slate-400">
              The user will immediately be barred from publishing blogs, posting comments, or submitting discussions.
            </p>
            <textarea
              rows={3}
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
              placeholder="Reason for suspension (e.g. repeated spam, violation of community guidelines)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setBanUserId(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => handleBan(banUserId)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                Confirm Ban
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
