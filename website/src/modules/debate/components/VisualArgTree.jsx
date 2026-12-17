import React, { useMemo } from "react";
import { findArgumentPath, getChildrenBySide } from "../utils/debateHelpers";

function computeTreeLayout(
  rootArg,
  argumentsMap,
  collapsedIds,
  { nodeW, nodeH, hGap, vGap, padX, padY }
) {
  if (!rootArg) {
    return { nodes: [], edges: [], width: 240, height: 100 };
  }

  const getOrderedVisibleChildren = (argId) => {
    if (collapsedIds.has(argId)) return [];
    const pros = getChildrenBySide(argumentsMap, argId, "pro");
    const cons = getChildrenBySide(argumentsMap, argId, "con");
    return [...pros, ...cons];
  };

  const getAllChildrenCount = (argId) => {
    return (
      getChildrenBySide(argumentsMap, argId, "pro").length +
      getChildrenBySide(argumentsMap, argId, "con").length
    );
  };

  // Pass 1: measure subtree widths bottom-up
  const widthMap = new Map();
  const childrenMap = new Map();

  const measure = (arg, visited = new Set()) => {
    if (visited.has(arg.id)) return nodeW;
    visited.add(arg.id);

    const children = getOrderedVisibleChildren(arg.id);
    childrenMap.set(arg.id, children);

    if (children.length === 0) {
      widthMap.set(arg.id, nodeW);
      return nodeW;
    }

    let totalChildW = 0;
    children.forEach((child, idx) => {
      totalChildW += measure(child, visited);
      if (idx < children.length - 1) totalChildW += hGap;
    });

    const w = Math.max(nodeW, totalChildW);
    widthMap.set(arg.id, w);
    return w;
  };

  const totalTreeWidth = measure(rootArg);

  // Pass 2: assign centered top-down coordinates
  const nodes = [];
  const edges = [];
  let maxDepth = 0;

  const place = (arg, leftX, depth, visited = new Set()) => {
    if (visited.has(arg.id)) return;
    visited.add(arg.id);

    if (depth > maxDepth) maxDepth = depth;
    const subW = widthMap.get(arg.id) || nodeW;
    const cx = leftX + subW / 2;
    const y = padY + depth * (nodeH + vGap);
    const x = cx - nodeW / 2;

    const totalChildCount = getAllChildrenCount(arg.id);
    nodes.push({
      arg,
      x,
      y,
      cx,
      cy: y + nodeH / 2,
      totalChildCount,
      isCollapsed: collapsedIds.has(arg.id) && totalChildCount > 0,
    });

    const children = childrenMap.get(arg.id) || [];
    if (children.length === 0) return;

    const childrenTotalW =
      children.reduce((acc, c) => acc + (widthMap.get(c.id) || nodeW), 0) +
      hGap * (children.length - 1);

    let cursorX = leftX + (subW - childrenTotalW) / 2;

    for (const child of children) {
      const childW = widthMap.get(child.id) || nodeW;
      const childCx = cursorX + childW / 2;
      const childY = padY + (depth + 1) * (nodeH + vGap);

      edges.push({
        id: `${arg.id}->${child.id}`,
        fromId: arg.id,
        toId: child.id,
        side: child.side,
        x1: cx,
        y1: y + nodeH,
        x2: childCx,
        y2: childY,
      });

      place(child, cursorX, depth + 1, visited);
      cursorX += childW + hGap;
    }
  };

  place(rootArg, padX, 0);

  return {
    nodes,
    edges,
    width: Math.max(240, totalTreeWidth + padX * 2),
    height: Math.max(84, padY * 2 + (maxDepth + 1) * nodeH + maxDepth * vGap + 10),
  };
}

export default function VisualArgTree({
  rootArgument,
  argumentsMap,
  selectedId,
  collapsedIds,
  zoom = 1,
  size = "compact", // "compact" | "expanded"
  onSelect,
  onToggleCollapse,
  onHoverArg,
}) {
  const dims =
    size === "expanded"
      ? { nodeW: 48, nodeH: 28, hGap: 18, vGap: 36, padX: 30, padY: 22 }
      : { nodeW: 36, nodeH: 22, hGap: 12, vGap: 26, padX: 22, padY: 14 };

  const activePathIds = useMemo(() => {
    const path = findArgumentPath(argumentsMap, selectedId);
    return new Set(path.map((p) => p.id));
  }, [argumentsMap, selectedId]);

  const layout = useMemo(
    () => computeTreeLayout(rootArgument, argumentsMap, collapsedIds, dims),
    [rootArgument, argumentsMap, collapsedIds, dims.nodeW, dims.nodeH, dims.hGap, dims.vGap, dims.padX, dims.padY]
  );

  // Draw inactive gray curves first, then active highlighted colored curves on top
  const inactiveEdges = [];
  const activeEdges = [];

  for (const edge of layout.edges) {
    const isOnActivePath =
      activePathIds.has(edge.fromId) && activePathIds.has(edge.toId);
    if (isOnActivePath) activeEdges.push(edge);
    else inactiveEdges.push(edge);
  }

  const renderEdgePath = (edge, isActive) => {
    const midY = (edge.y1 + edge.y2) / 2;
    const d = `M ${edge.x1} ${edge.y1} C ${edge.x1} ${midY}, ${edge.x2} ${midY}, ${edge.x2} ${edge.y2}`;
    return (
      <path
        key={edge.id}
        d={d}
        fill="none"
        className={`vtree-edge ${isActive ? `is-active side-${edge.side}` : "is-inactive"}`}
      />
    );
  };

  const badgeR = size === "expanded" ? 6.5 : 5;
  const crossArm = size === "expanded" ? 3 : 2.4;

  return (
    <div
      className="vtree-canvas-inner"
      style={{
        width: layout.width * zoom,
        height: layout.height * zoom,
      }}
    >
      <svg
        width={layout.width * zoom}
        height={layout.height * zoom}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="vtree-svg"
        role="img"
        aria-label="Argument map tree"
      >
        <g>{inactiveEdges.map((e) => renderEdgePath(e, false))}</g>
        <g>{activeEdges.map((e) => renderEdgePath(e, true))}</g>

        <g>
          {layout.nodes.map(({ arg, x, y, totalChildCount, isCollapsed }) => {
            const isSelected = arg.id === selectedId;
            const isOnPath = activePathIds.has(arg.id);
            const hasChildren = totalChildCount > 0;
            const badgeCx = x + dims.nodeW;
            const badgeCy = y + dims.nodeH;

            return (
              <g
                key={arg.id}
                className={`vtree-node-group side-${arg.side} ${
                  isOnPath ? "is-on-path" : ""
                } ${isSelected ? "is-selected" : ""}`}
                onClick={() => onSelect(arg.id)}
                onMouseEnter={() => onHoverArg && onHoverArg(arg)}
                onMouseLeave={() => onHoverArg && onHoverArg(null)}
                style={{ cursor: "pointer" }}
              >
                <title>{arg.text}</title>

                {/* Soft highlight backing behind active path / selected box */}
                {(isSelected || (isOnPath && arg.side !== "thesis")) && (
                  <rect
                    x={x - 5}
                    y={y - 5}
                    width={dims.nodeW + 10}
                    height={dims.nodeH + 10}
                    rx={8}
                    className={`vtree-node-halo ${isSelected ? "is-current" : ""}`}
                  />
                )}

                {/* Wordless color-coded rectangular box */}
                <rect
                  x={x}
                  y={y}
                  width={dims.nodeW}
                  height={dims.nodeH}
                  rx={4}
                  className="vtree-node-rect"
                />

                {/* Subtle expand/collapse dot (always shown if collapsed, or on hover) */}
                {hasChildren && onToggleCollapse && (
                  <g
                    className={`vtree-collapse-handle ${isCollapsed ? "is-collapsed" : ""}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleCollapse(arg.id);
                    }}
                  >
                    <circle
                      cx={badgeCx}
                      cy={badgeCy}
                      r={badgeR}
                      className="vtree-collapse-circle"
                    />
                    <path
                      d={
                        isCollapsed
                          ? `M ${badgeCx - crossArm} ${badgeCy} H ${badgeCx + crossArm} M ${badgeCx} ${badgeCy - crossArm} V ${badgeCy + crossArm}`
                          : `M ${badgeCx - crossArm} ${badgeCy} H ${badgeCx + crossArm}`
                      }
                      className="vtree-collapse-glyph"
                    />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
