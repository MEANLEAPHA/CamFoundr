import React from "react";
import { ChevronRight, Home, ArrowUp } from "lucide-react";
import { snippet } from "../utils/debateHelpers";

export default function DebateBreadcrumbs({
  path = [],
  onSelectArgument,
  onGoLobby,
}) {
  const canGoUp = path.length > 1;
  const parentArg = canGoUp ? path[path.length - 2] : null;

  return (
    <nav className="debate-breadcrumbs" aria-label="Argument navigation breadcrumbs">
      <div className="debate-breadcrumbs__trail">
        <button
          type="button"
          className="breadcrumb-chip is-home"
          onClick={onGoLobby}
          title="Debate Home"
        >
          <Home size={13} />
          <span>Debate Home</span>
        </button>

        {path.map((item, idx) => {
          const isLast = idx === path.length - 1;
          const labelPrefix =
            item.side === "thesis"
              ? "Thesis"
              : item.side === "pro"
              ? "Pro"
              : "Con";

          return (
            <React.Fragment key={item.id}>
              <ChevronRight size={14} className="breadcrumb-sep" aria-hidden="true" />
              <button
                type="button"
                className={`breadcrumb-chip side-${item.side} ${isLast ? "is-current" : ""}`}
                onClick={() => onSelectArgument(item.id)}
                aria-current={isLast ? "location" : undefined}
                title={item.text}
              >
                <span className="breadcrumb-tag">{labelPrefix}</span>
                <span className="breadcrumb-text">
                  {idx === 0 ? "Thesis" : snippet(item.text, 34)}
                </span>
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {canGoUp && parentArg && (
        <button
          type="button"
          className="breadcrumb-up-btn"
          onClick={() => onSelectArgument(parentArg.id)}
          title="Navigate up one level"
        >
          <ArrowUp size={14} />
          <span>Up a level</span>
        </button>
      )}
    </nav>
  );
}
