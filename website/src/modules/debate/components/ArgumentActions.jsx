import React, { useState, useRef, useEffect } from "react";
import {
  MoreHorizontal,
  Edit3,
  Trash2,
  Bookmark,
  Link2,
  MessageSquare,
  History,
  FolderInput,
  GitMerge,
  Flag,
  BookOpen,
  EllipsisVertical,
} from "lucide-react";

export default function ArgumentActions({
  argument,
  isBookmarked,
  isDebateActive,
  commentCount,
  onEdit,
  onDelete,
  onToggleBookmark,
  onCopyLink,
  onViewComments,
  onViewHistory,
  onMoveArgument,
  onLinkArgument,
  onAttachSource,
  onReportArgument,
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const handleAction = (fn) => (e) => {
    e.stopPropagation();
    setOpen(false);
    fn();
  };

  return (
    <div
      className="debate-menu-anchor"
      ref={menuRef}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className="debate-pill-btn"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        title="More actions"
        aria-label="Argument actions menu"
        aria-expanded={open}
        style={{background:'none'}}
      >
        <EllipsisVertical size={16} />
      </button>

      {open && (
        <div className="debate-dropdown-menu" role="menu">
          {isDebateActive && (
            <button type="button" role="menuitem" onClick={handleAction(() => onEdit(argument))}>
              <Edit3 size={14} />
              <span>Edit argument</span>
            </button>
          )}

          {isDebateActive && (
            <button
              type="button"
              role="menuitem"
              onClick={handleAction(() => onAttachSource(argument))}
            >
              <BookOpen size={14} />
              <span>Attach source</span>
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={handleAction(() => onToggleBookmark(argument.id))}
          >
            <Bookmark size={14} />
            <span>{isBookmarked ? "Remove bookmark" : "Bookmark"}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleAction(() => onCopyLink(argument.id))}
          >
            <Link2 size={14} />
            <span>Copy link</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleAction(() => onViewComments(argument.id))}
          >
            <MessageSquare size={14} />
            <span>View comments ({commentCount})</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleAction(() => onViewHistory(argument.id))}
          >
            <History size={14} />
            <span>View history</span>
          </button>

          {isDebateActive && (
            <>
              <hr className="debate-dropdown-divider" />
              <button
                type="button"
                role="menuitem"
                onClick={handleAction(() => onMoveArgument(argument))}
              >
                <FolderInput size={14} />
                <span>Move argument</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={handleAction(() => onLinkArgument(argument))}
              >
                <GitMerge size={14} />
                <span>Link to another argument</span>
              </button>
            </>
          )}

          <hr className="debate-dropdown-divider" />
          <button
            type="button"
            role="menuitem"
            onClick={handleAction(() => onReportArgument(argument))}
          >
            <Flag size={14} />
            <span>Report argument</span>
          </button>

          {isDebateActive && (
            <button
              type="button"
              role="menuitem"
              className="is-danger"
              onClick={handleAction(() => onDelete(argument))}
            >
              <Trash2 size={14} />
              <span>Delete argument</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
