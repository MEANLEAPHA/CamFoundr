import React, { useState } from "react";
import {
  X,
  Send,
  Reply,
  Edit3,
  Trash2,
  MessageSquare,
  AtSign,
  CornerDownRight,
} from "lucide-react";
import { formatRelativeTime } from "../utils/debateHelpers";

function renderTextWithMentions(text) {
  const parts = text.split(/(@[a-zA-Z0-9_]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("@") && part.length > 1) {
      return (
        <span key={idx} className="comment-mention-pill">
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function CommentItem({
  comment,
  allComments,
  users,
  currentUserId,
  isDebateActive,
  replyingToId,
  onStartReply,
  onCancelReply,
  onSubmitReply,
  onEditComment,
  onDeleteComment,
  depth = 0,
}) {
  const [replyText, setReplyText] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.text);

  const author = users[comment.userId];
  const isOwner = comment.userId === currentUserId;
  const replies = allComments.filter((c) => c.parentCommentId === comment.id);

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editText.trim()) return;
    onEditComment(comment.id, editText.trim());
    setIsEditing(false);
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onSubmitReply(comment.id, replyText.trim());
    setReplyText("");
    onCancelReply();
  };

  return (
    <div className={`comment-thread-node depth-${Math.min(depth, 3)}`}>
      <div className="comment-card">
        <div className="comment-card__header">
          <div className="comment-card__author">
            {author && (
              <>
                <img src={author.avatar} alt={author.name} />
                <div>
                  <span className="comment-card__name">{author.name}</span>
                  <span className="comment-card__handle">@{author.username}</span>
                </div>
              </>
            )}
          </div>
          <span className="comment-card__time">
            {formatRelativeTime(comment.createdAt)}
            {comment.updatedAt ? " (edited)" : ""}
          </span>
        </div>

        {isEditing ? (
          <form className="comment-inline-form" onSubmit={handleSaveEdit}>
            <textarea
              rows={2}
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              autoFocus
            />
            <div className="comment-inline-form__actions">
              <button
                type="button"
                className="debate-btn-secondary sm"
                onClick={() => {
                  setIsEditing(false);
                  setEditText(comment.text);
                }}
              >
                Cancel
              </button>
              <button type="submit" className="debate-btn-primary sm">
                Save
              </button>
            </div>
          </form>
        ) : (
          <p className="comment-card__body">{renderTextWithMentions(comment.text)}</p>
        )}

        <div className="comment-card__actions">
          {isDebateActive && (
            <button
              type="button"
              className="comment-action-link"
              onClick={() =>
                onStartReply(replyingToId === comment.id ? null : comment.id)
              }
            >
              <Reply size={13} />
              <span>Reply</span>
            </button>
          )}

          {isOwner && isDebateActive && !isEditing && (
            <>
              <button
                type="button"
                className="comment-action-link"
                onClick={() => {
                  setEditText(comment.text);
                  setIsEditing(true);
                }}
              >
                <Edit3 size={13} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                className="comment-action-link is-danger"
                onClick={() => onDeleteComment(comment.id)}
              >
                <Trash2 size={13} />
                <span>Delete</span>
              </button>
            </>
          )}
        </div>

        {replyingToId === comment.id && (
          <form className="comment-reply-box" onSubmit={handleSendReply}>
            <div className="comment-reply-box__label">
              <CornerDownRight size={13} />
              <span>Replying to @{author?.username || "user"}</span>
            </div>
            <textarea
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to @${author?.username || "user"}...`}
              autoFocus
            />
            <div className="comment-inline-form__actions">
              <button
                type="button"
                className="debate-btn-secondary sm"
                onClick={onCancelReply}
              >
                Cancel
              </button>
              <button type="submit" className="debate-btn-primary sm">
                <Send size={13} />
                <span>Post Reply</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {replies.length > 0 && (
        <div className="comment-replies-list">
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              allComments={allComments}
              users={users}
              currentUserId={currentUserId}
              isDebateActive={isDebateActive}
              replyingToId={replyingToId}
              onStartReply={onStartReply}
              onCancelReply={onCancelReply}
              onSubmitReply={onSubmitReply}
              onEditComment={onEditComment}
              onDeleteComment={onDeleteComment}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CommentPanel({
  isOpen,
  argument,
  comments = [],
  users,
  currentUserId,
  isDebateActive,
  onClose,
  onAddComment,
  onEditComment,
  onDeleteComment,
}) {
  const [newComment, setNewComment] = useState("");
  const [replyingToId, setReplyingToId] = useState(null);
  const [showMentions, setShowMentions] = useState(false);

  if (!isOpen || !argument) return null;

  const topLevelComments = comments.filter((c) => !c.parentCommentId);
  const participantsList = Object.values(users);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = newComment.trim();
    if (!trimmed) return;
    onAddComment(argument.id, null, trimmed);
    setNewComment("");
    setShowMentions(false);
  };

  const insertMention = (username) => {
    setNewComment((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}@${username} `);
    setShowMentions(false);
  };

  return (
    <div className="debate-drawer-backdrop" onClick={onClose}>
      <aside
        className="debate-drawer is-right"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Argument comment thread"
      >
        <div className="debate-drawer__header">
          <div className="debate-drawer__title-group">
            <MessageSquare size={18} />
            <div>
              <h3>Discussion Thread</h3>
              <span>
                {comments.length} comment{comments.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="debate-icon-btn sm"
            onClick={onClose}
            aria-label="Close comments"
          >
            <X size={18} />
          </button>
        </div>

        <div className={`comment-target-preview side-${argument.side}`}>
          <span className={`side-pill side-${argument.side}`}>
            {argument.side.toUpperCase()}
          </span>
          <p>{argument.text}</p>
        </div>

        <div className="debate-drawer__body">
          {topLevelComments.length === 0 ? (
            <div className="drawer-empty-state">
              <MessageSquare size={28} />
              <p>No comments on this claim yet. Start the discussion below!</p>
            </div>
          ) : (
            <div className="comment-thread-list">
              {topLevelComments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  allComments={comments}
                  users={users}
                  currentUserId={currentUserId}
                  isDebateActive={isDebateActive}
                  replyingToId={replyingToId}
                  onStartReply={setReplyingToId}
                  onCancelReply={() => setReplyingToId(null)}
                  onSubmitReply={(parentCommentId, text) =>
                    onAddComment(argument.id, parentCommentId, text)
                  }
                  onEditComment={onEditComment}
                  onDeleteComment={onDeleteComment}
                />
              ))}
            </div>
          )}
        </div>

        <form className="comment-composer" onSubmit={handleSubmit}>
          {showMentions && (
            <div className="mention-picker-bar">
              {participantsList.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="mention-picker-chip"
                  onClick={() => insertMention(u.username)}
                >
                  <img src={u.avatar} alt={u.name} />
                  <span>@{u.username}</span>
                </button>
              ))}
            </div>
          )}

          <textarea
            rows={2}
            disabled={!isDebateActive}
            value={newComment}
            onChange={(e) => {
              const val = e.target.value;
              setNewComment(val);
              if (val.endsWith("@")) setShowMentions(true);
            }}
            placeholder={
              isDebateActive
                ? "Add a comment or critique (use @ to mention participants)..."
                : "This debate is closed for new comments."
            }
          />
          <div className="comment-composer__footer">
            <button
              type="button"
              disabled={!isDebateActive}
              className="debate-btn-secondary sm"
              onClick={() => setShowMentions((prev) => !prev)}
              title="Mention a participant"
            >
              <AtSign size={14} />
              <span>Mention</span>
            </button>
            <button
              type="submit"
              disabled={!isDebateActive || !newComment.trim()}
              className="debate-btn-primary sm"
            >
              <Send size={14} />
              <span>Comment</span>
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
