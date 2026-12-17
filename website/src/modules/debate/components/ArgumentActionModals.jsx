import React, { useState, useMemo } from "react";
import {
  X,
  FolderInput,
  GitMerge,
  BookOpen,
  Flag,
  AlertCircle,
  Unlink,
} from "lucide-react";
import {
  findDescendants,
  getDebateArguments,
  isValidUrl,
  snippet,
} from "../utils/debateHelpers";

export function MoveArgumentModal({
  argument,
  argumentsMap,
  onConfirm,
  onCancel,
}) {
  const [newParentId, setNewParentId] = useState(argument?.parentId || "");
  const [newSide, setNewSide] = useState(argument?.side || "pro");

  const validParents = useMemo(() => {
    if (!argument) return [];
    const invalidIds = new Set([
      argument.id,
      ...findDescendants(argumentsMap, argument.id).map((d) => d.id),
    ]);
    return getDebateArguments(argumentsMap, argument.debateId).filter(
      (a) => !invalidIds.has(a.id)
    );
  }, [argument, argumentsMap]);

  if (!argument) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newParentId) return;
    onConfirm(argument.id, newParentId, newSide);
  };

  return (
    <div className="debate-modal-backdrop" onClick={onCancel}>
      <div className="debate-modal md" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="debate-modal__header">
          <div className="debate-modal__title">
            <FolderInput size={19} />
            <h3>Move Argument Branch</h3>
          </div>
          <button type="button" className="debate-icon-btn sm" onClick={onCancel}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="debate-modal__body settings-form">
          <div className="modal-quote-preview">
            <strong>Moving argument:</strong>
            <p>"{argument.text}"</p>
            <span>All child arguments under this claim will move with it.</span>
          </div>

          <div className="settings-field">
            <label htmlFor="move-parent-select">Destination Parent Argument</label>
            <select
              id="move-parent-select"
              value={newParentId}
              onChange={(e) => setNewParentId(e.target.value)}
            >
              {validParents.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.side.toUpperCase()}] {snippet(p.text, 70)}
                </option>
              ))}
            </select>
          </div>

          <div className="settings-field">
            <label>Position under new parent</label>
            <div className="side-choice-row">
              <button
                type="button"
                className={`side-choice-btn is-pro ${newSide === "pro" ? "is-selected" : ""}`}
                onClick={() => setNewSide("pro")}
              >
                Pro (Supports parent)
              </button>
              <button
                type="button"
                className={`side-choice-btn is-con ${newSide === "con" ? "is-selected" : ""}`}
                onClick={() => setNewSide("con")}
              >
                Con (Opposes parent)
              </button>
            </div>
          </div>

          <div className="debate-modal__footer">
            <button type="button" className="debate-btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="debate-btn-primary">
              Move Argument
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function LinkArgumentModal({
  argument,
  argumentsMap,
  onLink,
  onUnlink,
  onCancel,
}) {
  const [selectedTargetId, setSelectedTargetId] = useState("");
  const [filter, setFilter] = useState("");

  const candidates = useMemo(() => {
    if (!argument) return [];
    const alreadyLinked = new Set(argument.linkedIds || []);
    return getDebateArguments(argumentsMap, argument.debateId).filter(
      (a) =>
        a.id !== argument.id &&
        !alreadyLinked.has(a.id) &&
        a.text.toLowerCase().includes(filter.trim().toLowerCase())
    );
  }, [argument, argumentsMap, filter]);

  if (!argument) return null;

  const existingLinks = (argument.linkedIds || [])
    .map((id) => argumentsMap[id])
    .filter(Boolean);

  return (
    <div className="debate-modal-backdrop" onClick={onCancel}>
      <div className="debate-modal md" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="debate-modal__header">
          <div className="debate-modal__title">
            <GitMerge size={19} />
            <h3>Link Related Argument</h3>
          </div>
          <button type="button" className="debate-icon-btn sm" onClick={onCancel}>
            <X size={18} />
          </button>
        </div>

        <div className="debate-modal__body settings-form">
          <div className="modal-quote-preview">
            <strong>Current argument:</strong>
            <p>"{argument.text}"</p>
          </div>

          {existingLinks.length > 0 && (
            <div className="settings-field">
              <label>Linked Arguments</label>
              <div className="linked-manage-list">
                {existingLinks.map((la) => (
                  <div className="linked-manage-item" key={la.id}>
                    <span className={`side-pill side-${la.side}`}>
                      {la.side.toUpperCase()}
                    </span>
                    <p>{snippet(la.text, 65)}</p>
                    <button
                      type="button"
                      className="debate-icon-btn xs"
                      onClick={() => onUnlink(argument.id, la.id)}
                      title="Remove link"
                    >
                      <Unlink size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="settings-field">
            <label htmlFor="link-filter-input">Find an existing claim to reference</label>
            <input
              id="link-filter-input"
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter debate arguments..."
            />
          </div>

          <div className="link-candidates-list">
            {candidates.length === 0 ? (
              <p className="sidebar-empty">No matching arguments available to link.</p>
            ) : (
              candidates.map((cand) => (
                <button
                  key={cand.id}
                  type="button"
                  className={`link-candidate-item ${
                    selectedTargetId === cand.id ? "is-selected" : ""
                  }`}
                  onClick={() => setSelectedTargetId(cand.id)}
                >
                  <span className={`side-pill side-${cand.side}`}>
                    {cand.side.toUpperCase()}
                  </span>
                  <span>{cand.text}</span>
                </button>
              ))
            )}
          </div>

          <div className="debate-modal__footer">
            <button type="button" className="debate-btn-secondary" onClick={onCancel}>
              Close
            </button>
            <button
              type="button"
              className="debate-btn-primary"
              disabled={!selectedTargetId}
              onClick={() => {
                onLink(argument.id, selectedTargetId);
                setSelectedTargetId("");
              }}
            >
              Link Selected
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AttachSourceModal({ argument, onConfirm, onCancel }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  if (!argument) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!url.trim() || !isValidUrl(url)) {
      setError("Please provide a valid URL (e.g., https://unesco.org/...).");
      return;
    }
    onConfirm(argument.id, {
      title: title.trim(),
      url: url.trim(),
      description: description.trim(),
    });
  };

  return (
    <div className="debate-modal-backdrop" onClick={onCancel}>
      <div className="debate-modal md" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="debate-modal__header">
          <div className="debate-modal__title">
            <BookOpen size={19} />
            <h3>Attach Supporting Source</h3>
          </div>
          <button type="button" className="debate-icon-btn sm" onClick={onCancel}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="debate-modal__body settings-form">
          <div className="modal-quote-preview">
            <strong>For claim:</strong>
            <p>"{argument.text}"</p>
          </div>

          {error && (
            <div className="argument-editor__error" role="alert">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <div className="settings-field">
            <label htmlFor="src-title-modal">Source Title</label>
            <input
              id="src-title-modal"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., OECD Economic Policy Paper (2025)"
            />
          </div>

          <div className="settings-field">
            <label htmlFor="src-url-modal">
              Source URL <span className="req">*</span>
            </label>
            <input
              id="src-url-modal"
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError("");
              }}
              placeholder="https://example.org/study"
              required
            />
          </div>

          <div className="settings-field">
            <label htmlFor="src-desc-modal">Description (optional)</label>
            <textarea
              id="src-desc-modal"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key statistic or excerpt supported by this source..."
            />
          </div>

          <div className="debate-modal__footer">
            <button type="button" className="debate-btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="debate-btn-primary">
              Attach Source
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ReportArgumentModal({ argument, onConfirm, onCancel }) {
  const [reason, setReason] = useState("Duplicate or off-topic claim");
  const [details, setDetails] = useState("");

  if (!argument) return null;

  const reasons = [
    "Duplicate or off-topic claim",
    "Abusive or disrespectful language",
    "Misleading or fabricated source",
    "Contains multiple points (needs splitting)",
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(argument.id, reason, details.trim());
  };

  return (
    <div className="debate-modal-backdrop" onClick={onCancel}>
      <div className="debate-modal sm" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="debate-modal__header">
          <div className="debate-modal__title">
            <Flag size={18} />
            <h3>Report Argument</h3>
          </div>
          <button type="button" className="debate-icon-btn sm" onClick={onCancel}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="debate-modal__body settings-form">
          <div className="modal-quote-preview">
            <p>"{argument.text}"</p>
          </div>

          <div className="settings-field">
            <label>Reason</label>
            <select value={reason} onChange={(e) => setReason(e.target.value)}>
              {reasons.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="settings-field">
            <label htmlFor="report-details">Additional details (optional)</label>
            <textarea
              id="report-details"
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Explain why this claim needs moderator review..."
            />
          </div>

          <div className="debate-modal__footer">
            <button type="button" className="debate-btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="debate-btn-danger">
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
