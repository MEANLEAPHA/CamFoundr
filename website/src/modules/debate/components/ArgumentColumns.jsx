import React from "react";
import { Plus, ThumbsUp, ThumbsDown } from "lucide-react";
import ArgumentCard from "./ArgumentCard";
import ArgumentEditor from "./ArgumentEditor";
import {
  calculateAverageImpact,
  getChildrenBySide,
  getCommentCount,
} from "../utils/debateHelpers";

export default function ArgumentColumns({
  parentArgument,
  pros = [],
  cons = [],
  state,
  addingSide, // "pro" | "con" | null
  editingArgId,
  highlightedArgId,
  isDebateActive,
  onStartAdd,
  onCancelAdd,
  onSubmitAdd,
  onSelectArgument,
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
  const renderColumn = (side, items) => {
    const isPro = side === "pro";
    const isAddingHere = addingSide === side;

    return (
      <div className={`argument-column col-${side}`}>
        <div className={`argument-column__header side-${side}`}>
          <div className="argument-column__title">
              <p style={{margin:0, fontSize:'large', fontWeight:600}}>{isPro ? "Pros" : "Cons"}</p>
          </div>

          <button
            type="button"
            className={`add-arg-btn side-${side}`}
            disabled={!isDebateActive}
            onClick={() => onStartAdd(side)}
            title={
              isDebateActive
                ? `Add a ${isPro ? "Pro" : "Con"} argument`
                : "Debate is closed"
            }
          >
            <Plus size={18} />
            {/* <span>Add {isPro ? "Pro" : "Con"}</span> */}
          </button>
        </div>

        <div className="argument-column__list">
          {isAddingHere && (
            <ArgumentEditor
              mode="create"
              side={side}
              parentText={parentArgument?.text || ""}
              onSubmit={(payload) => onSubmitAdd(side, payload)}
              onCancel={onCancelAdd}
            />
          )}

          {items.length === 0 && !isAddingHere ? (
            <div className={`column-empty-state side-${side}`}>
              <p>
                No {isPro ? "supporting" : "opposing"} arguments here yet.
              </p>
            </div>
          ) : (
            items.map((arg) => {
              const author = state.users[arg.authorId];
              const impactStats = calculateAverageImpact(
                arg.id,
                state.votes,
                state.currentUserId
              );
              const commentCount = getCommentCount(state.comments, arg.id);
              const proChildCount = getChildrenBySide(state.arguments, arg.id, "pro").length;
              const conChildCount = getChildrenBySide(state.arguments, arg.id, "con").length;
              const isBookmarked = (arg.bookmarks || []).includes(state.currentUserId);
              const linkedArguments = (arg.linkedIds || [])
                .map((lid) => state.arguments[lid])
                .filter(Boolean);

              return (
                <ArgumentCard
                  key={arg.id}
                  argument={arg}
                  author={author}
                  impactStats={impactStats}
                  commentCount={commentCount}
                  proChildCount={proChildCount}
                  conChildCount={conChildCount}
                  linkedArguments={linkedArguments}
                  isSelected={false}
                  isHighlighted={highlightedArgId === arg.id}
                  isBookmarked={isBookmarked}
                  isEditing={editingArgId === arg.id}
                  isDebateActive={isDebateActive}
                  onSelect={onSelectArgument}
                  onVote={onVote}
                  onSaveEdit={onSaveEdit}
                  onCancelEdit={onCancelEdit}
                  onStartEdit={() => onStartEdit(arg.id)}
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
              );
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="argument-columns-grid">
      {renderColumn("pro", pros)}
      {renderColumn("con", cons)}
    </div>
  );
}
