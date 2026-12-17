import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  Share2,
  MoreVertical,
  Settings,
  PanelLeft,
  Network,
  Columns2,
  BookOpen,
  History,
  CheckCircle2,
  Lock,
  RotateCcw,
} from "lucide-react";

export default function DebateHeader({
  debate,
  participants,
  viewMode,
  onToggleViewMode,
  onBack,
  onShare,
  onOpenSettings,
  onToggleSidebar,
  onOpenSources,
  onOpenActivity,
  onResetMockData,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  const visibleAvatars = participants.slice(0, 4);
  const extraCount = Math.max(0, participants.length - visibleAvatars.length);
  const isActive = debate.status === "Active";

  return (
    <header className="debate-header">
      <div className="debate-header__top">

        <div className="debate-header__left">
          <button
            type="button"
            className="debate-icon-btn debate-back-btn"
            onClick={onBack}
            title="Back to debates"
          >
            <ArrowLeft size={18} />
          </button>
        </div>

        <div className="debate-header__title-wrap">
            <h1 className="debate-header__title">{debate.title}</h1>
        </div>

        <div className="debate-header__actions">
          {/* <div className="debate-participants-pill" title={`${participants.length} participants`}>
            <div className="debate-avatar-stack">
              {visibleAvatars.map((u) => (
                <img
                  key={u.id}
                  src={u.avatar}
                  alt={u.name}
                  className="debate-avatar-stack__img"
                />
              ))}
              {extraCount > 0 && (
                <span className="debate-avatar-stack__extra">+{extraCount}</span>
              )}
            </div>
            <span className="debate-participants-count">
              {participants.length} participant{participants.length === 1 ? "" : "s"}
            </span>
          </div> */}

          {/* <div className="debate-view-switch" role="group" aria-label="Workspace view mode">
            <button
              type="button"
              className={`debate-view-switch__btn ${viewMode === "columns" ? "is-selected" : ""}`}
              onClick={() => onToggleViewMode("columns")}
              title="Pros & Cons Columns View"
            >
              <Columns2 size={15} />
              <span>Columns</span>
            </button>
            <button
              type="button"
              className={`debate-view-switch__btn ${viewMode === "tree" ? "is-selected" : ""}`}
              onClick={() => onToggleViewMode("tree")}
              title="Full Argument Tree View"
            >
              <Network size={15} />
              <span>Tree</span>
            </button>
          </div> */}

          {/* <button
            type="button"
            className="debate-action-btn"
            onClick={onShare}
            title="Share debate link"
          >
            <Share2 size={16} />
            <span className="hide-sm">Share</span>
          </button> */}

          {/* <button
            type="button"
            className="debate-icon-btn"
            onClick={onToggleSidebar}
            title="Toggle discussion sidebar"
            aria-label="Toggle discussion sidebar"
          >
            <PanelLeft size={18} />
          </button> */}

          {/* <button
            type="button"
            className="debate-icon-btn"
            onClick={onOpenSettings}
            title="Debate settings"
            aria-label="Debate settings"
          >
            <Settings size={18} />
          </button> */}

          <div className="debate-menu-anchor" ref={menuRef}>
            <button
              type="button"
              className="debate-icon-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              title="More debate options"
              aria-label="More debate options"
            >
              <MoreVertical size={18} />
            </button>

            {menuOpen && (
              <div className="debate-dropdown-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSources();
                  }}
                >
                  <BookOpen size={15} />
                  <span>All Sources</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenActivity();
                  }}
                >
                  <History size={15} />
                  <span>Activity Log</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSettings();
                  }}
                >
                  <Settings size={15} />
                  <span>Discussion Settings</span>
                </button>
                <hr className="debate-dropdown-divider" />
                <button
                  type="button"
                  role="menuitem"
                  className="is-danger"
                  onClick={() => {
                    setMenuOpen(false);
                    onResetMockData();
                  }}
                >
                  <RotateCcw size={15} />
                  <span>Reset Mock Data</span>
                </button>
              </div>
            )}
          </div>
        </div>
        
      </div>
    </header>
  );
}
