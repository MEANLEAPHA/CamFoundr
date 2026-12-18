import React from "react";
import {
  MessageSquare,
  Bookmark,
  ExternalLink,
  BookOpen,
  ChevronRight,
  Link2,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import ImpactVoting from "./ImpactVoting";
import ArgumentActions from "./ArgumentActions";
import ArgumentEditor from "./ArgumentEditor";
import { formatRelativeTime } from "../utils/debateHelpers";

export default function ArgumentCard({
  argument,
  author,
  impactStats,
  commentCount,
  proChildCount,
  conChildCount,
  linkedArguments = [],
  isSelected,
  isHighlighted,
  isBookmarked,
  isEditing,
  isDebateActive,
  onSelect,
  onVote,
  onSaveEdit,
  onCancelEdit,
  onStartEdit,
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
  if (isEditing) {
    return (
      <ArgumentEditor
        mode="edit"
        side={argument.side}
        initialData={argument}
        onSubmit={(payload) => onSaveEdit(argument.id, payload)}
        onCancel={onCancelEdit}
      />
    );
  }

  const sources = argument.sources || [];
  const totalChildren = proChildCount + conChildCount;

  return (
    <article
      className={`argument-card side-${argument.side} ${isSelected ? "is-selected" : ""} ${
        isHighlighted ? "is-flash-highlight" : ""
      }`}
      onClick={() => onSelect(argument.id)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(argument.id);
        }
      }}
      role="button"
      aria-label={`Select ${argument.side} argument: ${argument.text}`}
    >
      {/* Card Header */}
      <div className="argument-card__top">
        <div className="argument-card__author">
          {author && (
           
              <div className="focused-author">
                <img src={author.avatar} alt={author.name} className="argument-card__avatar"/>
                <div >
                  <p className="focused-author__name" style={{margin:0, fontSize:'13px'}}>{author.name}</p>
                  <span className="focused-author__date" style={{marginTop:'5px', fontSize:'11px'}}>{formatRelativeTime(argument.createdAt)}</span>
                </div>
              </div>
       
          )}
        </div>

        <div className="argument-card__top-right">
          {isBookmarked && (
            <span
              className="argument-bookmark-badge"
              title="Bookmarked argument"
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(argument.id);
              }}
            >
              <Bookmark size={13} fill="currentColor" />
            </span>
          )}

          <ArgumentActions
            argument={argument}
            isBookmarked={isBookmarked}
            isDebateActive={isDebateActive}
            commentCount={commentCount}
            onEdit={onStartEdit}
            onDelete={onDelete}
            onToggleBookmark={onToggleBookmark}
            onCopyLink={onCopyLink}
            onViewComments={onViewComments} 
            onViewHistory={onViewHistory}
            onMoveArgument={onMoveArgument}
            onLinkArgument={onLinkArgument}
            onAttachSource={onAttachSource}
            onReportArgument={onReportArgument}
          />
        </div>
      </div>

      {/* Main Argument Text */}
      <div className="argument-card__body">
        <p className="argument-card__text">{argument.text}</p>
        {argument.explanation && (
          <p className="argument-card__explanation">{argument.explanation}</p>
        )}
      </div>

      {/* Sources Indicator */}
      {sources.length > 0 && (
        <div className="argument-card__sources" onClick={(e) => e.stopPropagation()}>
          {sources.map((src) => (
            <a
              key={src.id}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="source-indicator-pill"
              title={`${src.title} — Opens in new tab`}
            >
              <BookOpen size={12} />
              <span>{src.title}</span>
              <ExternalLink size={11} />
            </a>
          ))}
        </div>
      )}

      {/* Linked Argument References */}
      {linkedArguments.length > 0 && (
        <div className="argument-card__links" onClick={(e) => e.stopPropagation()}>
          {linkedArguments.map((linked) => (
            <button
              key={linked.id}
              type="button"
              className={`linked-ref-pill side-${linked.side}`}
              onClick={() => onSelect(linked.id)}
              title={`Jump to linked argument: ${linked.text}`}
            >
              <Link2 size={11} />
              <span>Linked: {linked.text.slice(0, 38)}{linked.text.length > 38 ? "..." : ""}</span>
            </button>
          ))}
        </div>
      )}

      {/* Card Footer */}
      <div className="argument-card__footer">
        <div className="argument-card__metrics">
          <ImpactVoting
            argument={argument}
            stats={impactStats}
            isDebateActive={isDebateActive}
            onVote={(score) => onVote(argument.id, score)}
          />

          <button
            type="button"
            className="card-metric-btn"
            onClick={(e) => {
              e.stopPropagation();
              onViewComments(argument.id);
            }}
            title="View comments"
            style={{background:'none', border: 'none'}}
          >
            <MessageSquare size={14} />
            <span>{commentCount}</span>
          </button>
        </div>

        <div className="argument-card__drill">
          {totalChildren > 0 ? (
            <div className="child-branch-counts">
              {proChildCount > 0 && (
                <span className="mini-count is-pro" style={{alignItems:'center', display:'flex', gap:'3px'}}><ThumbsUp size={14}/>+{proChildCount}</span>
              )}
              {conChildCount > 0 && (
                <span className="mini-count is-con"  style={{alignItems:'center', display:'flex', gap:'3px'}}><ThumbsDown size={14}/>+{conChildCount}</span>
              )}
            </div>
          ) : (
            <span className="explore-hint">Explore</span>
          )}
          <ChevronRight size={15} className="drill-arrow" />
        </div>
      </div>
    </article>
  );
}
