import React, { useState } from "react";
import {
  Network,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowUpRight,
  MessageSquare,
  Gauge,
} from "lucide-react";
import VisualArgTree from "./VisualArgTree";
import {
  calculateAverageImpact,
  getCommentCount,
  getChildrenBySide,
} from "../utils/debateHelpers";

export default function DebateTree({
  rootArgument,
  state,
  selectedId,
  onSelectArgument,
  onOpenInColumns,
}) {
  const [collapsedIds, setCollapsedIds] = useState(() => new Set());
  const [zoom, setZoom] = useState(1.05);
  const [hoveredArg, setHoveredArg] = useState(null);

  if (!rootArgument) return null;

  const toggleCollapse = (id) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setCollapsedIds(new Set());
  const collapseAllBranches = () => {
    const ids = Object.values(state.arguments)
      .filter((a) => a.debateId === rootArgument.debateId && a.parentId !== null)
      .map((a) => a.id);
    setCollapsedIds(new Set(ids));
  };

  const inspectedArg = hoveredArg || state.arguments[selectedId] || rootArgument;
  const inspectedImpact = inspectedArg
    ? calculateAverageImpact(inspectedArg.id, state.votes, state.currentUserId)
    : { average: 0, count: 0 };
  const inspectedComments = inspectedArg
    ? getCommentCount(state.comments, inspectedArg.id)
    : 0;
  const inspectedPros = inspectedArg
    ? getChildrenBySide(state.arguments, inspectedArg.id, "pro").length
    : 0;
  const inspectedCons = inspectedArg
    ? getChildrenBySide(state.arguments, inspectedArg.id, "con").length
    : 0;

  return (
    <section className="debate-tree-explorer" aria-label="Full Debate Tree View">
      <div className="debate-tree-explorer__toolbar">
        <div className="debate-tree-explorer__title">
          <Network size={17} />
          <div>
            <h3>Visual Argument Tree</h3>
            <span>Click any box to highlight its reasoning path, or open in Columns</span>
          </div>
        </div>
        <div className="debate-tree-explorer__actions">
          <button type="button" className="debate-btn-secondary sm" onClick={expandAll}>
            Expand All
          </button>
          <button
            type="button"
            className="debate-btn-secondary sm"
            onClick={collapseAllBranches}
          >
            Compact
          </button>
          <div className="minimap-zoom-group">
            <button
              type="button"
              className="minimap-ctrl-icon"
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
              aria-label="Zoom out tree"
            >
              <ZoomOut size={14} />
            </button>
            <span className="minimap-zoom-val">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              className="minimap-ctrl-icon"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(2))))}
              aria-label="Zoom in tree"
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              className="minimap-ctrl-icon"
              onClick={() => setZoom(1.05)}
              aria-label="Reset zoom"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
      </div>

      <div className="debate-tree-canvas is-visual-tree">
        <VisualArgTree
          rootArgument={rootArgument}
          argumentsMap={state.arguments}
          selectedId={selectedId}
          collapsedIds={collapsedIds}
          zoom={zoom}
          size="expanded"
          onSelect={onSelectArgument}
          onToggleCollapse={toggleCollapse}
          onHoverArg={setHoveredArg}
        />
      </div>

      {inspectedArg && (
        <div className={`tree-inspector-strip side-${inspectedArg.side}`}>
          <div className="tree-inspector-strip__body">
            <div className="tree-inspector-strip__meta">
              <span className={`side-pill side-${inspectedArg.side}`}>
                {inspectedArg.side.toUpperCase()}
              </span>
              <span>
                <Gauge size={13} /> {inspectedImpact.average.toFixed(1)}/4
              </span>
              <span>
                <MessageSquare size={13} /> {inspectedComments}
              </span>
              <span className="mini-count is-pro">{inspectedPros} Pro</span>
              <span className="mini-count is-con">{inspectedCons} Con</span>
            </div>
            <p className="tree-inspector-strip__text">{inspectedArg.text}</p>
          </div>

          <button
            type="button"
            className="debate-btn-primary sm"
            onClick={() => onOpenInColumns(inspectedArg.id)}
          >
            <span>Open in Columns</span>
            <ArrowUpRight size={14} />
          </button>
        </div>
      )}
    </section>
  );
}
