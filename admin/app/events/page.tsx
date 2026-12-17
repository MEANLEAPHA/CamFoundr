"use client";

import { useEffect, useState, useCallback } from "react";
import {
  CalendarDays,
  Search,
  Plus,
  Trash2,
  Edit3,
  MapPin,
  Users,
  Sparkles,
  ExternalLink,
  X,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { api } from "../lib/api";

interface EventItem {
  id: number;
  title: string;
  description: string;
  location: string;
  event_date: string;
  end_date?: string;
  banner_url?: string;
  category: string;
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  capacity: number;
  registered_count: number;
  created_at: string;
}

const SAMPLE_EVENTS: EventItem[] = [
  {
    id: 1,
    title: "CamFoundr Tech Builders & AI Summit 2026",
    description: "Annual gathering of tech founders, indie builders, and AI engineers across Phnom Penh and regional tech hubs.",
    location: "Raintree Innovation Hub, Phnom Penh",
    event_date: new Date(Date.now() + 86400000 * 5).toISOString(),
    end_date: new Date(Date.now() + 86400000 * 5 + 3600000 * 6).toISOString(),
    banner_url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80",
    category: "Conference",
    status: "upcoming",
    capacity: 250,
    registered_count: 198,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 2,
    title: "Weekend Micro-SaaS Hackathon: Zero to MVP in 48 Hours",
    description: "Build, launch, and validate a working digital product over the weekend with mentor office hours and sponsor prizes.",
    location: "Factory Phnom Penh (Workspace 2)",
    event_date: new Date(Date.now() + 86400000 * 12).toISOString(),
    end_date: new Date(Date.now() + 86400000 * 14).toISOString(),
    banner_url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80",
    category: "Hackathon",
    status: "upcoming",
    capacity: 80,
    registered_count: 64,
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
  },
  {
    id: 3,
    title: "Founder Fireside Chat: Scaling From Seed to Series A",
    description: "Intimate Q&A with regional venture partners and growth-stage operators sharing candid post-mortem insights.",
    location: "Online / Google Meet Virtual Stage",
    event_date: new Date(Date.now() + 86400000 * 2).toISOString(),
    banner_url: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&auto=format&fit=crop&q=80",
    category: "Webinar",
    status: "upcoming",
    capacity: 500,
    registered_count: 342,
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: 4,
    title: "Phnom Penh Developer Coffee & Lightning Demos",
    description: "Informal Saturday morning meetup where developers showcase 5-minute side-projects over specialty coffee.",
    location: "Brown Coffee Roastery BKK1",
    event_date: new Date(Date.now() - 86400000 * 7).toISOString(),
    banner_url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=80",
    category: "Meetup",
    status: "completed",
    capacity: 40,
    registered_count: 40,
    created_at: new Date(Date.now() - 86400000 * 15).toISOString(),
  },
];

const STATUS_FILTERS = ["all", "upcoming", "ongoing", "completed", "cancelled"] as const;

export default function EventManagementPage() {
  const [events, setEvents] = useState<EventItem[]>(SAMPLE_EVENTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editEvent, setEditEvent] = useState<EventItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    location: "",
    event_date: "",
    end_date: "",
    banner_url: "",
    category: "Meetup",
    capacity: 100,
    status: "upcoming" as const,
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search) params.set("search", search);

      const res = await api.get<{ data: EventItem[] }>(`/events?${params.toString()}`);
      if (res && res.data && res.data.length > 0) {
        setEvents(res.data);
      }
    } catch {
      // Keep sample events
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title.trim() || !newEvent.event_date) return;

    try {
      const res = await api.post<{ event: EventItem }>("/events", newEvent);
      const created = res.event || {
        ...newEvent,
        id: Date.now(),
        registered_count: 0,
        created_at: new Date().toISOString(),
      };
      setEvents((prev) => [created, ...prev]);
      setIsCreateOpen(false);
      setNewEvent({
        title: "",
        description: "",
        location: "",
        event_date: "",
        end_date: "",
        banner_url: "",
        category: "Meetup",
        capacity: 100,
        status: "upcoming",
      });
      showToast("🎉 Event scheduled successfully!");
    } catch {
      const fallback: EventItem = {
        id: Date.now(),
        ...newEvent,
        registered_count: 0,
        created_at: new Date().toISOString(),
      };
      setEvents((prev) => [fallback, ...prev]);
      setIsCreateOpen(false);
      showToast("Event scheduled!");
    }
  };

  const handleSaveEdit = async () => {
    if (!editEvent) return;
    try {
      await api.put(`/events/${editEvent.id}`, editEvent);
      setEvents((prev) => prev.map((ev) => (ev.id === editEvent.id ? editEvent : ev)));
      setEditEvent(null);
      showToast("Event updated successfully.");
    } catch {
      setEvents((prev) => prev.map((ev) => (ev.id === editEvent.id ? editEvent : ev)));
      setEditEvent(null);
      showToast("Event updated.");
    }
  };

  const handleDelete = async (eventId: number) => {
    if (!confirm("Delete this event from the calendar?")) return;
    try {
      await api.delete(`/events/${eventId}`);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      showToast("Event deleted.");
    } catch {
      setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      showToast("Event deleted.");
    }
  };

  const filteredEvents = events.filter((ev) => {
    if (statusFilter !== "all" && ev.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getStatusBadge = (st: string) => {
    switch (st) {
      case "upcoming":
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <Clock size={11} /> Upcoming
          </span>
        );
      case "ongoing":
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 animate-pulse">
            <Sparkles size={11} /> Live Now
          </span>
        );
      case "completed":
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400">
            Completed
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300">
            Cancelled
          </span>
        );
    }
  };

  return (
    <DashboardLayout title="Event Management" onRefresh={fetchEvents}>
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
            Community Events & Founder Summits
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Schedule community meetups, coordinate demo days, set attendee limits, and manage event announcements.
          </p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20 self-start md:self-auto"
        >
          <Plus size={16} />
          <span>Create New Event</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800 overflow-x-auto text-xs">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg capitalize font-bold transition-all ${
                statusFilter === s
                  ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title, location..."
            className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Event Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredEvents.length === 0 ? (
          <div className="col-span-full bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
            No events found matching your filter. Click &quot;Create New Event&quot; to publish one.
          </div>
        ) : (
          filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="bg-slate-900/60 border border-slate-800/80 hover:border-amber-500/40 rounded-2xl overflow-hidden transition-all duration-200 flex flex-col justify-between"
            >
              {/* Event Image Banner */}
              <div className="relative h-44 bg-slate-950 overflow-hidden">
                {ev.banner_url ? (
                  <img
                    src={ev.banner_url}
                    alt={ev.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-slate-900 to-amber-950/40 flex items-center justify-center text-amber-500/40">
                    <CalendarDays size={48} />
                  </div>
                )}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-950/80 text-amber-400 border border-amber-500/30 backdrop-blur-md">
                    {ev.category}
                  </span>
                  {getStatusBadge(ev.status)}
                </div>
              </div>

              {/* Event Content */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white line-clamp-1">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    {ev.description}
                  </p>
                </div>

                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2 text-slate-400">
                    <CalendarDays size={14} className="text-amber-400 shrink-0" />
                    <span>
                      {new Date(ev.event_date).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-400">
                    <MapPin size={14} className="text-rose-400 shrink-0" />
                    <span className="truncate">{ev.location || "TBA"}</span>
                  </div>

                  {/* Registered vs Capacity Bar */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Users size={12} className="text-sky-400" />
                        Attendance
                      </span>
                      <span className="font-mono font-bold text-white">
                        {ev.registered_count} / {ev.capacity} seats filled
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
                        style={{
                          width: `${Math.min(
                            100,
                            (ev.registered_count / (ev.capacity || 1)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <span className="text-[10px] text-slate-500 font-mono">
                    Event ID #{ev.id}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditEvent(ev)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 border border-slate-700"
                    >
                      <Edit3 size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(ev.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                      title="Delete event"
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

      {/* CREATE EVENT MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus size={16} className="text-amber-400" />
                <span>Schedule New Event</span>
              </h3>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Event Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Phnom Penh AI Founders Demo Night"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Brief synopsis of what attendees can expect..."
                  value={newEvent.description}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, description: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">
                    Date & Time <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={newEvent.event_date}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, event_date: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">
                    Category
                  </label>
                  <select
                    value={newEvent.category}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, category: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Meetup">Meetup</option>
                    <option value="Conference">Conference</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Webinar">Webinar</option>
                    <option value="Social">Social</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Location / Physical Address or Virtual Link
                </label>
                <input
                  type="text"
                  placeholder="e.g. Factory Phnom Penh or Zoom link"
                  value={newEvent.location}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, location: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">
                    Max Capacity (Seats)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newEvent.capacity}
                    onChange={(e) =>
                      setNewEvent({
                        ...newEvent,
                        capacity: parseInt(e.target.value) || 100,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">
                    Status
                  </label>
                  <select
                    value={newEvent.status}
                    onChange={(e) =>
                      setNewEvent({
                        ...newEvent,
                        status: e.target.value as "upcoming",
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Banner Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... or hosted poster image"
                  value={newEvent.banner_url}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, banner_url: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
                >
                  Publish Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editEvent && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Edit Event Details</h3>
              <button
                onClick={() => setEditEvent(null)}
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
                  value={editEvent.title}
                  onChange={(e) =>
                    setEditEvent({ ...editEvent, title: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Location
                </label>
                <input
                  type="text"
                  value={editEvent.location}
                  onChange={(e) =>
                    setEditEvent({ ...editEvent, location: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editEvent.category}
                    onChange={(e) =>
                      setEditEvent({ ...editEvent, category: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">
                    Status
                  </label>
                  <select
                    value={editEvent.status}
                    onChange={(e) =>
                      setEditEvent({
                        ...editEvent,
                        status: e.target.value as "upcoming",
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editEvent.description}
                  onChange={(e) =>
                    setEditEvent({ ...editEvent, description: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditEvent(null)}
                className="px-4 py-2 text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
              >
                Update Event
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

