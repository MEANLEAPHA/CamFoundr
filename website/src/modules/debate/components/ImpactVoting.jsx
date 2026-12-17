import React, { useState, useRef, useEffect } from "react";
import { Gauge, Check, Star } from "lucide-react";
import { IMPACT_LABELS } from "../utils/mockDebateData";

export default function ImpactVoting({
  stats,
  isThesis = false,
  isDebateActive = true,
  onVote,
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const { average = 0, count = 0, userScore = null } = stats || {};
  const fillPercent = Math.min(100, Math.max(0, (average / 4) * 100));

  return (
    <div
      className="impact-voting-wrap"
      ref={wrapRef}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className={`impact-trigger-btn ${userScore !== null ? "has-voted" : ""}`}
        onClick={() => setOpen((prev) => !prev)}
        title={`Impact score: ${average}/4 (${count} vote${count === 1 ? "" : "s"})`}
        aria-expanded={open}
      >
        <Star size={14} className="impact-trigger-btn__icon" />
        <div className="impact-meter-track" aria-hidden="true">
          <div
            className="impact-meter-fill"
            style={{ width: `${fillPercent}%` }}
          />
        </div>
     
        
        {userScore !== null && (
          <span className="impact-your-pill" title="Your vote">
            You: {userScore}
          </span>
        )}
      </button>

      {open && (
        <div className="impact-popover" role="dialog" aria-label="Impact voting">
          <div className="impact-popover__header">
            <strong style={{textAlign:'center'}}>{isThesis ? "Thesis Clarity & Weight" : "Rate Argument Impact"}</strong>
            <br />
            <span>
              Avg: <b>{average.toFixed(1)}</b> / 4 
            </span>
            <span>
              Qty: <b>{count}</b> vote{count === 1 ? "" : "s"}
            </span>
          </div>
          <br />
          <p className="impact-popover__sub">
            {isThesis
              ? "How compelling is the main thesis statement?"
              : "How strongly does this argument impact its parent claim?"}
          </p>

          <div className="impact-options-list">
            {[0, 1, 2, 3, 4].map((score) => {
              const info = IMPACT_LABELS[score];
              const isSelected = userScore === score;
              return (
                <button
                  key={score}
                  type="button"
                  disabled={!isDebateActive}
                  className={`impact-option-btn ${isSelected ? "is-selected" : ""}`}
                  onClick={() => {
                    onVote(score);
                    setOpen(false);
                  }}
                >
                  <span
                    className="impact-option-score"
                    style={{ backgroundColor: info.color }}
                  >
                    {score}
                  </span>
                  <div className="impact-option-copy">
                    <span className="impact-option-title">{info.label}</span>
                    {/* <span className="impact-option-desc">{info.description}</span> */}
                  </div>
                  {isSelected && <Check size={15} className="impact-option-check" />}
                </button>
              );
            })}
          </div>

          {!isDebateActive && (
            <div className="impact-popover__locked">
              This debate is closed. Voting is disabled.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
