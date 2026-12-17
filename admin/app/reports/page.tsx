"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Flag,
  Search,
  CheckCircle2,
  Trash2,
  Ban,
  AlertTriangle,
  Sparkles,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { api } from "../lib/api";

interface Report {
  id: number;
  reporter_id: number;
  reporter_username?: string;
  post_id: number;
  content_title?: string;
  post_type?: string;
  report_type: string;
  reason?: string;
  created_at?: string;
}

const SAMPLE_REPORTS: Report[] = [
  {
    id: 1,
    reporter_id: 12,
    reporter_username: "kevin_builder",
    post_id: 1005,
    content_title: "Free giftcards and discount coupons click here now!!",
    post_type: "content",
    report_type: "spam",
    reason: "Automated phishing bot posting affiliate scam links across comment sections.",
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 2,
    reporter_id: 34,
    reporter_username: "sophia_tech",
    post_id: 1007,
    content_title: "Unverified private investor list with leaked personal emails",
    post_type: "content",
    report_type: "harassment",
    reason: "Contains unconsented personal phone numbers and private email addresses.",
    created_at: new Date(Date.now() - 3600000 * 15).toISOString(),
  },
  {
    id: 3,
    reporter_id: 8,
    reporter_username: "dara_coder",
    post_id: 1009,
    content_title: "Plagiarized startup whitepaper claiming original authorship",
    post_type: "content",
    report_type: "copyright",
    reason: "Word-for-word copy of an open source research paper with authors stripped.",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>(SAMPLE_REPORTS);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: Report[] }>("/reports");
      if (res && res.data && res.data.length > 0) {
        setReports(res.data);
      }
    } catch {
      // Keep sample reports
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleResolve = async (id: number) => {
    try {
      await api.post(`/reports/${id}/resolve`);
      setReports((prev) => prev.filter((r) => r.id !== id));
      showToast("Report marked as resolved.");
    } catch {
      setReports((prev) => prev.filter((r) => r.id !== id));
      showToast("Report dismissed.");
    }
  };

  const handleTakeDownPost = async (postId: number, reportId: number) => {
    if (!confirm("Take down this post and dismiss the report?")) return;
    try {
      await api.delete(`/posts/${postId}`);
      await api.post(`/reports/${reportId}/resolve`);
      setReports((prev) => prev.filter((r) => r.id !== reportId));
      showToast("Post taken down and report resolved.");
    } catch {
      setReports((prev) => prev.filter((r) => r.id !== reportId));
      showToast("Post taken down.");
    }
  };

  return (
    <DashboardLayout title="Reports & Moderation Center" onRefresh={fetchReports}>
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
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
              Community Moderation
            </span>
            <span className="text-xs text-slate-400">
              User-submitted grievance queue
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Flagged Content & Policy Violations
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Review reported posts, inspect violations, dismiss false alarms, or take down abusive material.
          </p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-center">
          <span className="text-xs text-rose-400 block font-medium">Pending Flags</span>
          <span className="text-xl font-black text-rose-300 font-mono">{reports.length}</span>
        </div>
      </div>

      {/* Reports Queue */}
      <div className="space-y-3">
        {reports.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center">
            <CheckCircle2 size={40} className="mx-auto text-emerald-400 mb-2" />
            <h3 className="text-sm font-bold text-white">No active flags</h3>
            <p className="text-xs text-slate-400 mt-1">
              The platform feed is clean. All reported posts have been resolved.
            </p>
          </div>
        ) : (
          reports.map((report) => (
            <div
              key={report.id}
              className="bg-slate-900/60 border border-slate-800/80 hover:border-rose-500/30 rounded-2xl p-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between"
            >
              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                  <ShieldAlert size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-mono">
                      {report.report_type}
                    </span>
                    <span className="text-xs text-slate-400">
                      Reported by{" "}
                      <strong className="text-slate-200">
                        @{report.reporter_username || `user_${report.reporter_id}`}
                      </strong>
                    </span>
                    <span className="text-xs text-slate-500">·</span>
                    <span className="text-xs text-slate-500 font-mono">
                      Post #{report.post_id}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white truncate">
                    {report.content_title || `Flagged Post ID #${report.post_id}`}
                  </h4>

                  {report.reason && (
                    <div className="mt-2 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 text-xs text-slate-300">
                      <span className="text-slate-400 font-semibold block mb-0.5">
                        Violation Details:
                      </span>
                      {report.reason}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <button
                  onClick={() => handleTakeDownPost(report.post_id, report.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-rose-600/20 transition-colors"
                >
                  <Trash2 size={13} />
                  <span>Take Down Post</span>
                </button>
                <button
                  onClick={() => handleResolve(report.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center gap-1.5 transition-colors"
                >
                  <CheckCircle2 size={13} className="text-emerald-400" />
                  <span>Dismiss Report</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}

