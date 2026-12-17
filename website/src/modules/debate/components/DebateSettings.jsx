import React, { useState } from "react";
import { X, Settings, CheckCircle2, Lock, RotateCcw, UserCheck } from "lucide-react";

export default function DebateSettings({
  isOpen,
  debate,
  users,
  currentUserId,
  onClose,
  onSaveSettings,
  onSwitchUser,
  onResetMockData,
}) {
  const [title, setTitle] = useState(debate?.title || "");
  const [description, setDescription] = useState(debate?.description || "");
  const [status, setStatus] = useState(debate?.status || "Active");

  if (!isOpen || !debate) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSaveSettings({
      title: title.trim(),
      description: description.trim(),
      status,
    });
    onClose();
  };

  return (
    <div className="debate-modal-backdrop" onClick={onClose}>
      <div
        className="debate-modal md"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
      >
        <div className="debate-modal__header">
          <div className="debate-modal__title">
            <Settings size={19} />
            <h3 id="settings-modal-title">Discussion Settings</h3>
          </div>
          <button
            type="button"
            className="debate-icon-btn sm"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="debate-modal__body settings-form">
          <div className="settings-field">
            <label htmlFor="debate-title-input">Debate Title</label>
            <input
              id="debate-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="settings-field">
            <label htmlFor="debate-desc-input">Description</label>
            <textarea
              id="debate-desc-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="settings-field">
            <label>Debate Status</label>
            <div className="status-toggle-group">
              <button
                type="button"
                className={`status-option-btn ${status === "Active" ? "is-active" : ""}`}
                onClick={() => setStatus("Active")}
              >
                <CheckCircle2 size={15} />
                <div>
                  <strong>Active</strong>
                  <span>Participants can add, edit, vote, and comment</span>
                </div>
              </button>
              <button
                type="button"
                className={`status-option-btn ${status === "Closed" ? "is-closed" : ""}`}
                onClick={() => setStatus("Closed")}
              >
                <Lock size={15} />
                <div>
                  <strong>Closed</strong>
                  <span>Read-only archive; voting & new edits locked</span>
                </div>
              </button>
            </div>
          </div>

          <div className="settings-field">
            <label>
              <UserCheck size={14} /> Active Mock Persona (test multi-user voting/comments)
            </label>
            <div className="persona-switcher-grid">
              {Object.values(users).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className={`persona-chip ${u.id === currentUserId ? "is-selected" : ""}`}
                  onClick={() => onSwitchUser(u.id)}
                >
                  <img src={u.avatar} alt={u.name} />
                  <div>
                    <strong>{u.name}</strong>
                    <span>{u.role}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="settings-reset-box">
            <div>
              <strong>Reset Local Mock Data</strong>
              <p>Restore initial sample debates, arguments, votes, and comments.</p>
            </div>
            <button
              type="button"
              className="debate-btn-secondary sm"
              onClick={() => {
                onResetMockData();
                onClose();
              }}
            >
              <RotateCcw size={14} />
              <span>Reset All</span>
            </button>
          </div>

          <div className="debate-modal__footer">
            <button type="button" className="debate-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="debate-btn-primary">
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
