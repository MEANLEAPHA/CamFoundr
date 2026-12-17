import React from "react";
import {
  PlusCircle,
  Edit3,
  Trash2,
  MessageSquare,
  Gauge,
  FolderInput,
  BookOpen,
  GitMerge,
  Flag,
  History,
  ArrowUpRight,
} from "lucide-react";
import { formatRelativeTime } from "../utils/debateHelpers";

const ACTIVITY_ICONS = {
  created: <PlusCircle size={14} />,
  edited: <Edit3 size={14} />,
  deleted: <Trash2 size={14} />,
  comment: <MessageSquare size={14} />,
  vote: <Gauge size={14} />,
  moved: <FolderInput size={14} />,
  source: <BookOpen size={14} />,
  linked: <GitMerge size={14} />,
  reported: <Flag size={14} />,
};

export default function DebateActivity({
  activities = [],
  users,
  argumentsMap,
  filterArgumentId = null,
  onClearFilter,
  onSelectArgument,
}) {
  const filtered = filterArgumentId
    ? activities.filter((a) => a.targetArgumentId === filterArgumentId)
    : activities;

  const filterTarget = filterArgumentId ? argumentsMap[filterArgumentId] : null;

  return (
    <div className="debate-activity-wrap">
      {filterArgumentId && (
        <div className="activity-filter-banner">
          <div>
            <strong>Filtered to argument:</strong>
            <p>{filterTarget ? filterTarget.text : "Selected argument"}</p>
          </div>
          {onClearFilter && (
            <button
              type="button"
              className="debate-btn-secondary sm"
              onClick={onClearFilter}
            >
              Show All
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="drawer-empty-state">
          <History size={28} />
          <p>No activity recorded here yet.</p>
        </div>
      ) : (
        <ul className="activity-timeline">
          {filtered.map((item) => {
            const user = users[item.userId];
            const targetExists =
              item.targetArgumentId && Boolean(argumentsMap[item.targetArgumentId]);

            return (
              <li key={item.id} className={`activity-entry type-${item.type}`}>
                <span className={`activity-icon type-${item.type}`}>
                  {ACTIVITY_ICONS[item.type] || <History size={14} />}
                </span>

                <div className="activity-entry__content">
                  <div className="activity-entry__top">
                    <strong>{user?.name || "Participant"}</strong>
                    <span>{formatRelativeTime(item.createdAt)}</span>
                  </div>
                  <div className="activity-entry__detail">{item.detail}</div>

                  {item.targetSnippet && (
                    <button
                      type="button"
                      disabled={!targetExists}
                      className="activity-target-btn"
                      onClick={() =>
                        targetExists && onSelectArgument(item.targetArgumentId)
                      }
                    >
                      <span>"{item.targetSnippet}"</span>
                      {targetExists && <ArrowUpRight size={12} />}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
