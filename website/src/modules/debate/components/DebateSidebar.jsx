import React, { useState, useMemo } from "react";
import {
  X,
  Search,
  LayoutDashboard,
  UserCheck,
  Bookmark,
  History,
  BookOpen,
  Users,
  Settings,
  ArrowUpRight,
} from "lucide-react";
import SourcePanel from "./SourcePanel";
import DebateActivity from "./DebateActivity";
import {
  searchArguments,
  getDebateArguments,
  getAllDiscussionSources,
  getParticipantStats,
} from "../utils/debateHelpers";

const TABS = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={15} /> },
  { id: "mine", label: "My Posts", icon: <UserCheck size={15} /> },
  { id: "bookmarks", label: "Bookmarks", icon: <Bookmark size={15} /> },
  { id: "activity", label: "Activity", icon: <History size={15} /> },
  { id: "sources", label: "Sources", icon: <BookOpen size={15} /> },
  { id: "participants", label: "People", icon: <Users size={15} /> },
];

export default function DebateSidebar({
  isOpen,
  activeTab,
  onChangeTab,
  activityFilterArgId,
  onClearActivityFilter,
  debate,
  state,
  onClose,
  onSelectArgument,
  onOpenSettings,
  onRemoveSource,
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const debateArgs = useMemo(
    () => getDebateArguments(state.arguments, debate.id),
    [state.arguments, debate.id]
  );

  const searchResults = useMemo(
    () => searchArguments(state.arguments, debate.id, searchQuery),
    [state.arguments, debate.id, searchQuery]
  );

  const myContributions = useMemo(
    () => debateArgs.filter((a) => a.authorId === state.currentUserId),
    [debateArgs, state.currentUserId]
  );

  const bookmarkedArgs = useMemo(
    () => debateArgs.filter((a) => (a.bookmarks || []).includes(state.currentUserId)),
    [debateArgs, state.currentUserId]
  );

  const debateSources = useMemo(
    () => getAllDiscussionSources(state.arguments, debate.id),
    [state.arguments, debate.id]
  );

  const participants = useMemo(
    () => getParticipantStats(state, debate.id),
    [state, debate.id]
  );

  const debateActivities = useMemo(
    () => state.activities.filter((a) => a.debateId === debate.id),
    [state.activities, debate.id]
  );

  if (!isOpen) return null;

  const prosCount = debateArgs.filter((a) => a.side === "pro").length;
  const consCount = debateArgs.filter((a) => a.side === "con").length;
  const totalComments = Object.values(state.comments).filter((c) =>
    debateArgs.some((a) => a.id === c.argumentId)
  ).length;

  const renderArgumentList = (items, emptyText) => {
    if (items.length === 0) {
      return <div className="sidebar-empty">{emptyText}</div>;
    }
    return (
      <div className="sidebar-arg-list">
        {items.map((arg) => (
          <button
            key={arg.id}
            type="button"
            className={`sidebar-arg-item side-${arg.side}`}
            onClick={() => onSelectArgument(arg.id)}
          >
            <span className={`side-pill side-${arg.side}`}>
              {arg.side.toUpperCase()}
            </span>
            <p>{arg.text}</p>
            <ArrowUpRight size={14} className="sidebar-arg-item__arrow" />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="debate-drawer-backdrop" onClick={onClose}>
      <aside
        className="debate-drawer is-left"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Discussion navigation sidebar"
      >
        <div className="debate-drawer__header">
          <div className="debate-drawer__title-group">
            <LayoutDashboard size={18} />
            <div>
              <h3>Discussion Panel</h3>
              <span>Explore claims, sources & activity</span>
            </div>
          </div>
          <button
            type="button"
            className="debate-icon-btn sm"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Field */}
        <div className="sidebar-search-box">
          <Search size={15} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search argument text..."
            aria-label="Search arguments"
          />
          {searchQuery && (
            <button
              type="button"
              className="sidebar-search-clear"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Live Search Results */}
        {searchQuery.trim() ? (
          <div className="debate-drawer__body">
            <div className="sidebar-section-heading">
              Search Results ({searchResults.length})
            </div>
            {renderArgumentList(
              searchResults,
              `No arguments matched "${searchQuery.trim()}".`
            )}
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="sidebar-tabs-grid" role="tablist">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`sidebar-tab-btn ${activeTab === tab.id ? "is-active" : ""}`}
                  onClick={() => onChangeTab(tab.id)}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
              <button
                type="button"
                className="sidebar-tab-btn"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
              >
                <Settings size={15} />
                <span>Settings</span>
              </button>
            </div>

            <div className="debate-drawer__body">
              {activeTab === "overview" && (
                <div className="sidebar-overview">
                  <h4>{debate.title}</h4>
                  <p>{debate.description}</p>

                  <div className="overview-stats-grid">
                    <div className="overview-stat-card">
                      <strong>{debateArgs.length}</strong>
                      <span>Total Claims</span>
                    </div>
                    <div className="overview-stat-card is-pro">
                      <strong>{prosCount}</strong>
                      <span>Pros</span>
                    </div>
                    <div className="overview-stat-card is-con">
                      <strong>{consCount}</strong>
                      <span>Cons</span>
                    </div>
                    <div className="overview-stat-card">
                      <strong>{totalComments}</strong>
                      <span>Comments</span>
                    </div>
                    <div className="overview-stat-card">
                      <strong>{debateSources.length}</strong>
                      <span>Sources</span>
                    </div>
                    <div className="overview-stat-card">
                      <strong>{participants.length}</strong>
                      <span>Participants</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "mine" &&
                renderArgumentList(
                  myContributions,
                  "You haven't created any arguments in this debate yet."
                )}

              {activeTab === "bookmarks" &&
                renderArgumentList(
                  bookmarkedArgs,
                  "No bookmarked arguments yet. Use an argument's menu or bookmark icon to save it here."
                )}

              {activeTab === "activity" && (
                <DebateActivity
                  activities={debateActivities}
                  users={state.users}
                  argumentsMap={state.arguments}
                  filterArgumentId={activityFilterArgId}
                  onClearFilter={onClearActivityFilter}
                  onSelectArgument={(id) => {
                    onSelectArgument(id);
                    onClose();
                  }}
                />
              )}

              {activeTab === "sources" && (
                <SourcePanel
                  sources={debateSources}
                  users={state.users}
                  isDebateActive={debate.status === "Active"}
                  onNavigateToArgument={(id) => {
                    onSelectArgument(id);
                    onClose();
                  }}
                  onRemoveSource={onRemoveSource}
                />
              )}

              {activeTab === "participants" && (
                <div className="participants-list">
                  {participants.map((p) => (
                    <div className="participant-row" key={p.id}>
                      <img src={p.avatar} alt={p.name} />
                      <div className="participant-row__info">
                        <div className="participant-row__name">
                          <strong>{p.name}</strong>
                          {p.id === state.currentUserId && (
                            <span className="you-badge">You</span>
                          )}
                        </div>
                        <span className="participant-row__role">{p.role}</span>
                      </div>
                      <div className="participant-row__stats">
                        <span>{p.argumentsCount} claims</span>
                        <span>{p.votesCount} votes</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
