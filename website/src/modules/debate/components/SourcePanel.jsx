import React from "react";
import { BookOpen, ExternalLink, ArrowUpRight, Trash2 } from "lucide-react";

export default function SourcePanel({
  sources = [],
  users,
  isDebateActive,
  onNavigateToArgument,
  onRemoveSource,
}) {
  if (sources.length === 0) {
    return (
      <div className="drawer-empty-state">
        <BookOpen size={28} />
        <p>No external sources have been attached to this debate yet.</p>
      </div>
    );
  }

  return (
    <div className="source-panel-list">
      {sources.map((src) => {
        const addedBy = users[src.addedBy];
        return (
          <div className="source-panel-item" key={src.id}>
            <div className="source-panel-item__top">
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="source-panel-item__title"
              >
                <BookOpen size={14} />
                <span>{src.title}</span>
                <ExternalLink size={12} />
              </a>
              {isDebateActive && onRemoveSource && (
                <button
                  type="button"
                  className="debate-icon-btn xs"
                  onClick={() => onRemoveSource(src.argumentId, src.id)}
                  title="Remove source"
                  aria-label="Remove source"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>

            {src.description && (
              <p className="source-panel-item__desc">{src.description}</p>
            )}

            <div className="source-panel-item__meta">
              <span className="source-url-preview">{src.url}</span>
              {addedBy && <span>Added by {addedBy.name}</span>}
            </div>

            <button
              type="button"
              className={`source-arg-jump side-${src.argumentSide}`}
              onClick={() => onNavigateToArgument(src.argumentId)}
            >
              <span className={`side-dot side-${src.argumentSide}`} />
              <span>
                {src.argumentText.slice(0, 72)}
                {src.argumentText.length > 72 ? "..." : ""}
              </span>
              <ArrowUpRight size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
