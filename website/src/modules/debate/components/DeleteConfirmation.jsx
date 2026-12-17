import React from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";

export default function DeleteConfirmation({
  argument,
  descendantCount = 0,
  onConfirm,
  onCancel,
}) {
  if (!argument) return null;

  return (
    <div className="debate-modal-backdrop" onClick={onCancel}>
      <div
        className="debate-modal sm"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
      >
        <div className="debate-modal__header">
          <div className="debate-modal__title is-danger">
            <AlertTriangle size={20} />
            <h3 id="delete-modal-title">Delete Argument?</h3>
          </div>
          <button
            type="button"
            className="debate-icon-btn sm"
            onClick={onCancel}
            aria-label="Cancel delete"
          >
            <X size={18} />
          </button>
        </div>

        <div className="debate-modal__body">
          <div className="delete-preview-quote">"{argument.text}"</div>

          <p className="delete-warning-copy">
            Deleting this argument is permanent and will also remove all nested
            replies, votes, sources, and comments inside its subtree.
          </p>

          {descendantCount > 0 && (
            <div className="delete-descendant-alert">
              <strong>Warning:</strong> {descendantCount} child argument
              {descendantCount === 1 ? "" : "s"} under this claim will also be
              permanently deleted.
            </div>
          )}
        </div>

        <div className="debate-modal__footer">
          <button type="button" className="debate-btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="debate-btn-danger"
            onClick={() => onConfirm(argument.id)}
          >
            <Trash2 size={15} />
            <span>
              Delete {descendantCount > 0 ? `(${descendantCount + 1} items)` : "Argument"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
