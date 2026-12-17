import React, { useState, useEffect, useRef } from "react";
import { X, PlusCircle, Save, Link as LinkIcon, AlertCircle } from "lucide-react";
import { isValidUrl } from "../utils/debateHelpers";

export default function ArgumentEditor({
  mode = "create", // "create" | "edit"
  side = "pro",
  parentText = "",
  initialData = null,
  onSubmit,
  onCancel,
}) {
  const [text, setText] = useState(initialData?.text || "");
  const [explanation, setExplanation] = useState(initialData?.explanation || "");
  const [sourceTitle, setSourceTitle] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const textAreaRef = useRef(null);

  useEffect(() => {
    textAreaRef.current?.focus();
  }, []);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedText = text.trim();
    if (!trimmedText) {
      setError("Please enter an argument statement before submitting.");
      return;
    }

    if (trimmedText.length < 6) {
      setError("Please write a clear argument statement (at least 6 characters).");
      return;
    }

    const trimmedUrl = sourceUrl.trim();
    if (trimmedUrl && !isValidUrl(trimmedUrl)) {
      setError("Please enter a valid source URL (e.g. https://example.com).");
      return;
    }

    setSubmitting(true);
    const result = onSubmit({
      text: trimmedText,
      explanation: explanation.trim(),
      source: trimmedUrl
        ? {
            title: sourceTitle.trim(),
            url: trimmedUrl,
          }
        : null,
    });

    if (result && result.error) {
      setError(result.error);
      setSubmitting(false);
    }
  };

  const isPro = side === "pro";
  const isEdit = mode === "edit";

  return (
    <form
      className={`argument-editor side-${side}`}
      onSubmit={handleFormSubmit}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="argument-editor__header">
        <div className="argument-editor__title">
          <span className={`editor-side-tag side-${side}`}>
            {isEdit
              ? `Edit ${side === "thesis" ? "Thesis" : side.toUpperCase()}`
              : `New ${isPro ? "Pro" : "Con"} Argument`}
          </span>
          {!isEdit && parentText && (
            <span className="argument-editor__parent-hint" title={parentText}>
              {isPro ? "Supporting:" : "Opposing:"} "{parentText.slice(0, 48)}
              {parentText.length > 48 ? "..." : ""}"
            </span>
          )}
        </div>
        <button
          type="button"
          className="debate-icon-btn sm"
          onClick={onCancel}
          aria-label="Close editor"
        >
          <X size={16} />
        </button>
      </div>

      {error && (
        <div className="argument-editor__error" role="alert">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      <div className="argument-editor__field">
        <label htmlFor={`arg-text-${mode}-${side}`}>
          Argument Claim <span className="req">*</span>
        </label>
        <textarea
          id={`arg-text-${mode}-${side}`}
          ref={textAreaRef}
          rows={3}
          maxLength={400}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError("");
          }}
          placeholder="State one clear, concise point..."
        />
        <span className="field-char-count">{text.trim().length}/400</span>
      </div>

      <div className="argument-editor__field">
        <label htmlFor={`arg-exp-${mode}-${side}`}>
          Explanation <span>(optional)</span>
        </label>
        <textarea
          id={`arg-exp-${mode}-${side}`}
          rows={2}
          maxLength={600}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder="Add context, reasoning, or clarification..."
        />
      </div>

      {!isEdit && (
        <div className="argument-editor__source-grid">
          <div className="argument-editor__field">
            <label htmlFor={`arg-src-url-${side}`}>
              <LinkIcon size={12} /> Source URL <span>(optional)</span>
            </label>
            <input
              id={`arg-src-url-${side}`}
              type="text"
              value={sourceUrl}
              onChange={(e) => {
                setSourceUrl(e.target.value);
                if (error) setError("");
              }}
              placeholder="https://example.org/research"
            />
          </div>
          <div className="argument-editor__field">
            <label htmlFor={`arg-src-title-${side}`}>
              Source Title <span>(optional)</span>
            </label>
            <input
              id={`arg-src-title-${side}`}
              type="text"
              value={sourceTitle}
              onChange={(e) => setSourceTitle(e.target.value)}
              placeholder="Study or article title"
            />
          </div>
        </div>
      )}

      <div className="argument-editor__actions">
        <button
          type="button"
          className="debate-btn-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="submit"
          className={`debate-btn-primary side-${side}`}
          disabled={submitting}
        >
          {isEdit ? <Save size={15} /> : <PlusCircle size={15} />}
          <span>{isEdit ? "Save Changes" : `Add ${isPro ? "Pro" : "Con"}`}</span>
        </button>
      </div>
    </form>
  );
}
