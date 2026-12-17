import React, { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  MoreHorizontal,
  Bookmark,
  Link2,
  Edit3,
  BookOpen,
  History,
  ArrowUpLeft,
  ExternalLink,
  Scale,
  EllipsisVertical,
} from "lucide-react";
import ImpactVoting from "./ImpactVoting";
import { formatFullDate } from "../utils/debateHelpers";

export default function ThesisCard({
  argument,
  rootThesis,
  author,
  impactStats,
  commentCount,
  proCount,
  conCount,
  isBookmarked,
  isDebateActive,
  currentUserId,
  onSelectThesis,
  onOpenComments,
  onOpenImpactVote,
  onEdit,
  onToggleBookmark,
  onCopyLink,
  onViewHistory,
  onAttachSource,
  linkedArguments = [],
  onSelectArgument,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen]);

  if (!argument) return null;

  const isRoot = argument.side === "thesis";
  const sideLabel = isRoot
    ? "Main Thesis"
    : argument.side === "pro"
    ? "Focused Pro Argument"
    : "Focused Con Argument";

  return (
    <div className="thesis-wrapper">
      <article className={`focused-parent-card side-${argument.side}`}>
        <div className="focused-parent-card__header">
          <div className="focused-parent-card__meta">
  
            {author && (
              <div className="focused-author">
                <img src={author.avatar} alt={author.name} />
                <div >
                  <p className="focused-author__name" style={{margin:0, fontSize:'15px'}}>{author.name}</p>
                  <span className="focused-author__date" style={{marginTop:'5px'}}>{formatFullDate(argument.createdAt)}</span>
                </div>
              </div>
              
            )}
          </div>

          <div className="focused-parent-card__top-actions">
           

            <div className="debate-menu-anchor" ref={menuRef}>
              <button
                type="button"
                className="debate-pill-btn"
                onClick={() => setMenuOpen((o) => !o)}
                title="More options"
                aria-label="More options"
                style={{background:'none', }}
              >
                <EllipsisVertical size={25} />
              </button>

              {menuOpen && (
                <div className="debate-dropdown-menu" role="menu">
                  {isDebateActive && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onEdit(argument);
                      }}
                    >
                      <Edit3 size={14} />
                      <span>Edit {isRoot ? "Thesis" : "Argument"}</span>
                    </button>
                  )}
                  {isDebateActive && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onAttachSource(argument);
                      }}
                    >
                      <BookOpen size={14} />
                      <span>Attach Source</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleBookmark(argument.id);
                    }}
                  >
                    <Bookmark size={14} />
                    <span>{isBookmarked ? "Remove Bookmark" : "Bookmark"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onCopyLink(argument.id);
                    }}
                  >
                    <Link2 size={14} />
                    <span>Copy Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenComments(argument.id);
                    }}
                  >
                    <MessageSquare size={14} />
                    <span>View Comments ({commentCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onViewHistory(argument.id);
                    }}
                  >
                    <History size={14} />
                    <span>View History</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <h2 className="focused-parent-card__statement">{argument.text}</h2>

        {argument.explanation && (
          <p className="focused-parent-card__explanation">{argument.explanation}</p>
        )}

        {/* Attached Sources */}
        {argument.sources && argument.sources.length > 0 && (
          <div className="focused-sources-row">
            {argument.sources.map((src) => (
              <a
                key={src.id}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="source-chip"
                title={src.description || src.url}
              >
                <BookOpen size={13} />
                <span>{src.title}</span>
                <ExternalLink size={12} />
              </a>
            ))}
          </div>
        )}

        {/* Linked Arguments */}
        {linkedArguments.length > 0 && (
          <div className="linked-args-row">
            <span className="linked-args-row__label">Linked claims:</span>
            {linkedArguments.map((la) => (
              <button
                key={la.id}
                type="button"
                className={`linked-arg-chip side-${la.side}`}
                onClick={() => onSelectArgument(la.id)}
              >
                <Link2 size={12} />
                <span>{la.text}</span>
              </button>
            ))}
          </div>
        )}

        <div className="focused-parent-card__footer">
          <div className="focused-stats-group">
            <ImpactVoting
              argument={argument}
              stats={impactStats}
              isThesis={isRoot}
              isDebateActive={isDebateActive}
              currentUserId={currentUserId}
              onVote={(score) => onOpenImpactVote(argument.id, score)}
            />

            <button
              type="button"
              className="card-metric-btn"
              onClick={() => onOpenComments(argument.id)}
              style={{border: 'none', background: 'none', padding: 0}}
            >
              <MessageSquare size={16} />
           
            </button>
          </div>
           <Bookmark size={16} fill={isBookmarked ? "currentColor" : "none"} />
        </div>
      </article>
    </div>
  );
}
