import React, { useState } from "react";
import {
  ChevronUp,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  GitBranch,
  Expand,
  Shrink,
} from "lucide-react";
import VisualArgTree from "./VisualArgTree";
import { snippet } from "../utils/debateHelpers";

export default function DebateMinimap({
  rootArgument,
  argumentsMap,
  selectedId,
  onSelectArgument,
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [collapsedIds, setCollapsedIds] = useState(() => new Set());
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

  const handleExpandAll = () => setCollapsedIds(new Set());

  const handleCollapseChildren = () => {
    const allBranchParents = Object.values(argumentsMap)
      .filter((a) => a.debateId === rootArgument.debateId && a.parentId !== null)
      .map((a) => a.id);
    setCollapsedIds(new Set(allBranchParents));
  };

  const previewArg = hoveredArg || argumentsMap[selectedId] || rootArgument;

  return (
    <div className="debate-minimap">
      <div className="debate-minimap__bar">
        <div className="debate-minimap__title">
          <GitBranch size={15} />
          <span>Argument Map</span>
        </div>

        <div className="debate-minimap__controls">
          {isOpen && (
            <>
              <button
                type="button"
                className="minimap-ctrl-btn"
                onClick={handleExpandAll}
                title="Expand all branches"
              >
              <Expand size={15}/>
              </button>
              <button
                type="button"
                className="minimap-ctrl-btn"
                onClick={handleCollapseChildren}
                title="Collapse nested branches"
              >
              <Shrink size={15}/>
              </button>

              <div className="minimap-zoom-group">
                <button
                  type="button"
                  className="minimap-ctrl-icon"
                  onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(2))))}
                  title="Zoom out"
                  aria-label="Zoom out minimap"
                >
                  <ZoomOut size={14} />
                </button>
                <span className="minimap-zoom-val">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  className="minimap-ctrl-icon"
                  onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
                  title="Zoom in"
                  aria-label="Zoom in minimap"
                >
                  <ZoomIn size={14} />
                </button>
               
              </div>
            </>
          )}
        </div>
      </div>

      {isOpen && (
        <>
          <div className="debate-minimap__viewport is-tree-surface">
            <VisualArgTree
              rootArgument={rootArgument}
              argumentsMap={argumentsMap}
              selectedId={selectedId}
              collapsedIds={collapsedIds}
              zoom={zoom}
              size="compact"
              onSelect={onSelectArgument}
              onToggleCollapse={toggleCollapse}
              onHoverArg={setHoveredArg}
            />
          </div>

          {previewArg && (
            <div className="debate-minimap__preview-bar">
              <span className={`side-pill side-${previewArg.side}`}>
                {previewArg.side.toUpperCase()}
              </span>
              <span className="debate-minimap__preview-text">
                {snippet(previewArg.text, 110)}
              </span>
            </div>
          )}
        </>
      )}

      {/* Bottom centered toggle pill inspired by classic minimap drawer handle */}
      <button
        type="button"
        className="debate-minimap__bottom-toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        title={isOpen ? "Collapse argument map" : "Expand argument map"}
        aria-label={isOpen ? "Collapse argument map" : "Expand argument map"}
      >
        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>
    </div>
  );
}
