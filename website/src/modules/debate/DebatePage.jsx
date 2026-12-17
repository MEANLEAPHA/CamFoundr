import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Plus,
  MessageSquare,
  Users,
  GitBranch,
  CheckCircle2,
  Lock,
  ArrowRight,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";

import {
  DEBATE_STORAGE_KEY,
  createInitialDebateState,
} from "./utils/mockDebateData";
import {
  generateId,
  findArgument,
  findDescendants,
  findArgumentPath,
  getChildrenBySide,
  getDebateArguments,
  calculateAverageImpact,
  getCommentCount,
  getCommentsForArgument,
  addArgument,
  editArgument,
  deleteArgumentSubtree,
  moveArgument,
  linkArgument,
  unlinkArgument,
  toggleBookmark,
  attachSource,
  removeSource,
  submitVote,
  addComment,
  editComment,
  deleteComment,
  formatFullDate,
} from "./utils/debateHelpers";

import DebateHeader from "./components/DebateHeader";
import DebateMinimap from "./components/DebateMinimap";
import DebateBreadcrumbs from "./components/DebateBreadcrumbs";
import ThesisCard from "./components/ThesisCard";
import ArgumentColumns from "./components/ArgumentColumns";
import ArgumentEditor from "./components/ArgumentEditor";
import CommentPanel from "./components/CommentPanel";
import DebateSidebar from "./components/DebateSidebar";
import DebateTree from "./components/DebateTree";
import DeleteConfirmation from "./components/DeleteConfirmation";
import DebateSettings from "./components/DebateSettings";
import {
  MoveArgumentModal,
  LinkArgumentModal,
  AttachSourceModal,
  ReportArgumentModal,
} from "./components/ArgumentActionModals";

import "./styles/DebatePage.css";
import "./styles/ArgumentCard.css";
import "./styles/DebateComponents.css";

function loadInitialState() {
  try {
    const raw = localStorage.getItem(DEBATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.debates && parsed.arguments) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Could not parse saved debate state, using defaults.", err);
  }
  return createInitialDebateState();
}

export function DebatePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [state, setState] = useState(loadInitialState);

  const [activeDebateId, setActiveDebateId] = useState(() => {
    const paramDebate = searchParams.get("debate");
    if (paramDebate && state.debates[paramDebate]) return paramDebate;
    return state.activeDebateId || Object.keys(state.debates)[0];
  });
  const [screen, setScreen] = useState("workspace"); // "workspace" | "hub"
  const [viewMode, setViewMode] = useState("columns"); // "columns" | "tree"

  const currentDebate = state.debates[activeDebateId] || Object.values(state.debates)[0];

  const [selectedArgId, setSelectedArgId] = useState(() => {
    const paramArg = searchParams.get("arg");
    if (paramArg && state.arguments[paramArg]) return paramArg;
    return currentDebate?.rootArgumentId || null;
  });

  // UI transient states
  const [addingSide, setAddingSide] = useState(null); // "pro" | "con" | null
  const [editingArgId, setEditingArgId] = useState(null);
  const [highlightedArgId, setHighlightedArgId] = useState(null);

  // Drawers & Panels
  const [commentArgId, setCommentArgId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState("overview");
  const [activityFilterArgId, setActivityFilterArgId] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Modals
  const [deleteTargetArg, setDeleteTargetArg] = useState(null);
  const [moveTargetArg, setMoveTargetArg] = useState(null);
  const [linkTargetArg, setLinkTargetArg] = useState(null);
  const [sourceTargetArg, setSourceTargetArg] = useState(null);
  const [reportTargetArg, setReportTargetArg] = useState(null);
  const [newDebateModalOpen, setNewDebateModalOpen] = useState(false);
  const [newDebateTitle, setNewDebateTitle] = useState("");
  const [newDebateThesis, setNewDebateThesis] = useState("");
  const [newDebateDesc, setNewDebateDesc] = useState("");

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        DEBATE_STORAGE_KEY,
        JSON.stringify({
          ...state,
          activeDebateId,
        })
      );
    } catch (err) {
      console.warn("Failed to persist debate state:", err);
    }
  }, [state, activeDebateId]);

  // Derived objects for current debate
  const rootThesis = currentDebate
    ? findArgument(state.arguments, currentDebate.rootArgumentId)
    : null;

  const focusedArgument =
    findArgument(state.arguments, selectedArgId) || rootThesis;

  const breadcrumbPath = useMemo(() => {
    if (!focusedArgument) return [];
    return findArgumentPath(state.arguments, focusedArgument.id);
  }, [state.arguments, focusedArgument]);

  const childPros = useMemo(() => {
    if (!focusedArgument) return [];
    return getChildrenBySide(state.arguments, focusedArgument.id, "pro");
  }, [state.arguments, focusedArgument]);

  const childCons = useMemo(() => {
    if (!focusedArgument) return [];
    return getChildrenBySide(state.arguments, focusedArgument.id, "con");
  }, [state.arguments, focusedArgument]);

  const debateParticipants = useMemo(() => {
    if (!currentDebate) return [];
    return currentDebate.participants
      .map((uid) => state.users[uid])
      .filter(Boolean);
  }, [currentDebate, state.users]);

  const isDebateActive = currentDebate?.status === "Active";

  const flashHighlight = (argId) => {
    setHighlightedArgId(argId);
    setTimeout(() => {
      setHighlightedArgId((prev) => (prev === argId ? null : prev));
    }, 1800);
  };

  const handleSelectArgument = (argId) => {
    const target = findArgument(state.arguments, argId);
    if (!target) return;
    setActiveDebateId(target.debateId);
    setSelectedArgId(argId);
    setAddingSide(null);
    setEditingArgId(null);
    setScreen("workspace");
  };

  const handleOpenDebate = (debateId) => {
    const debate = state.debates[debateId];
    if (!debate) return;
    setActiveDebateId(debateId);
    setSelectedArgId(debate.rootArgumentId);
    setAddingSide(null);
    setEditingArgId(null);
    setViewMode("columns");
    setScreen("workspace");
  };

  // Share / Copy Link
  const copyLinkToClipboard = (argId = null) => {
    const url = new URL(window.location.href);
    url.searchParams.set("debate", currentDebate.id);
    if (argId) url.searchParams.set("arg", argId);
    else url.searchParams.delete("arg");

    setSearchParams(url.searchParams, { replace: true });

    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url.toString())
        .then(() => toast.success("Link copied to clipboard!"))
        .catch(() => toast.success("URL updated with shareable debate link."));
    } else {
      toast.success("URL updated with shareable debate link.");
    }
  };

  // Add Argument
  const handleAddArgument = (side, payload) => {
    if (!isDebateActive) {
      toast.error("This debate is closed.");
      return { error: "Debate is closed." };
    }
    const result = addArgument(state, {
      debateId: currentDebate.id,
      parentId: focusedArgument.id,
      side,
      text: payload.text,
      explanation: payload.explanation,
      source: payload.source,
      authorId: state.currentUserId,
    });
    if (result.error) {
      toast.error(result.error);
      return result;
    }
    setState(result.state);
    setAddingSide(null);
    flashHighlight(result.newArgumentId);
    toast.success(`${side === "pro" ? "Pro" : "Con"} argument added`);
    return result;
  };

  // Edit Argument
  const handleSaveEdit = (argumentId, payload) => {
    if (!isDebateActive) {
      toast.error("This debate is closed.");
      return { error: "Debate is closed." };
    }
    const result = editArgument(state, {
      argumentId,
      text: payload.text,
      explanation: payload.explanation,
      userId: state.currentUserId,
    });
    if (result.error) {
      toast.error(result.error);
      return result;
    }
    setState(result.state);
    setEditingArgId(null);
    toast.success("Changes saved");
    return result;
  };

  // Delete Argument Subtree
  const handleConfirmDelete = (argumentId) => {
    const result = deleteArgumentSubtree(state, {
      argumentId,
      userId: state.currentUserId,
    });
    if (result.error) {
      toast.error(result.error);
      return;
    }

    setState(result.state);
    setDeleteTargetArg(null);

    if (result.removedIds.has(selectedArgId)) {
      setSelectedArgId(result.fallbackParentId || currentDebate.rootArgumentId);
    }
    if (result.removedIds.has(commentArgId)) {
      setCommentArgId(null);
    }
    toast.success("Argument and descendants deleted");
  };

  // Vote
  const handleVote = (argumentId, score) => {
    if (!isDebateActive) {
      toast.error("This debate is closed.");
      return;
    }
    setState((prev) =>
      submitVote(prev, {
        argumentId,
        userId: prev.currentUserId,
        score,
      })
    );
    toast.success(`Impact score updated (${score}/4)`);
  };

  // Bookmark
  const handleToggleBookmark = (argumentId) => {
    const res = toggleBookmark(state, {
      argumentId,
      userId: state.currentUserId,
    });
    setState(res.state);
    toast.success(res.isBookmarked ? "Argument bookmarked" : "Bookmark removed");
  };

  // Move Argument
  const handleConfirmMove = (argumentId, newParentId, newSide) => {
    const res = moveArgument(state, {
      argumentId,
      newParentId,
      newSide,
      userId: state.currentUserId,
    });
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setState(res.state);
    setMoveTargetArg(null);
    flashHighlight(argumentId);
    toast.success("Argument branch moved");
  };

  // Link Argument
  const handleLinkArgument = (argumentId, targetArgumentId) => {
    const res = linkArgument(state, {
      argumentId,
      targetArgumentId,
      userId: state.currentUserId,
    });
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setState(res.state);
    // Keep modal refreshed using updated state via state lookup below
    toast.success("Argument linked");
  };

  const handleUnlinkArgument = (argumentId, targetArgumentId) => {
    setState((prev) => unlinkArgument(prev, { argumentId, targetArgumentId }));
    toast.success("Link removed");
  };

  // Attach Source
  const handleAttachSource = (argumentId, { title, url, description }) => {
    const res = attachSource(state, {
      argumentId,
      title,
      url,
      description,
      userId: state.currentUserId,
    });
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setState(res.state);
    setSourceTargetArg(null);
    toast.success("Source attached");
  };

  const handleRemoveSource = (argumentId, sourceId) => {
    setState((prev) => removeSource(prev, { argumentId, sourceId }));
    toast.success("Source removed");
  };

  // Report Argument
  const handleSubmitReport = (argumentId, reason, details) => {
    const target = state.arguments[argumentId];
    if (!target) return;
    setState((prev) => ({
      ...prev,
      activities: [
        {
          id: generateId("act"),
          debateId: target.debateId,
          type: "reported",
          userId: prev.currentUserId,
          targetArgumentId: argumentId,
          targetSnippet: target.text.slice(0, 75),
          detail: `Flagged for review: ${reason}${details ? ` (${details})` : ""}`,
          createdAt: new Date().toISOString(),
        },
        ...prev.activities,
      ],
    }));
    setReportTargetArg(null);
    toast.success("Report submitted to debate moderators");
  };

  // Comments
  const handleAddComment = (argumentId, parentCommentId, text) => {
    const res = addComment(state, {
      argumentId,
      parentCommentId,
      userId: state.currentUserId,
      text,
    });
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setState(res.state);
    toast.success(parentCommentId ? "Reply posted" : "Comment added");
  };

  const handleEditComment = (commentId, text) => {
    const res = editComment(state, { commentId, text });
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setState(res.state);
    toast.success("Comment updated");
  };

  const handleDeleteComment = (commentId) => {
    setState((prev) => deleteComment(prev, { commentId }));
    toast.success("Comment deleted");
  };

  // Settings & Personas
  const handleSaveSettings = ({ title, description, status }) => {
    setState((prev) => ({
      ...prev,
      debates: {
        ...prev.debates,
        [currentDebate.id]: {
          ...prev.debates[currentDebate.id],
          title,
          description,
          status,
        },
      },
    }));
    toast.success("Debate settings updated");
  };

  const handleSwitchUser = (userId) => {
    setState((prev) => ({ ...prev, currentUserId: userId }));
    const user = state.users[userId];
    if (user) toast.success(`Switched mock user to ${user.name}`);
  };

  const handleResetMockData = () => {
    const fresh = createInitialDebateState();
    localStorage.removeItem(DEBATE_STORAGE_KEY);
    setState(fresh);
    setActiveDebateId(fresh.activeDebateId);
    setSelectedArgId(fresh.debates[fresh.activeDebateId].rootArgumentId);
    setAddingSide(null);
    setEditingArgId(null);
    setCommentArgId(null);
    toast.success("Debate mock data reset to defaults");
  };

  const handleCreateDebate = (e) => {
    e.preventDefault();
    const cleanTitle = newDebateTitle.trim();
    const cleanThesis = newDebateThesis.trim();
    if (!cleanTitle || !cleanThesis) {
      toast.error("Please provide both a debate title and a main thesis.");
      return;
    }

    const debateId = generateId("debate");
    const rootId = generateId("arg");
    const now = new Date().toISOString();

    const newDebate = {
      id: debateId,
      title: cleanTitle,
      description:
        newDebateDesc.trim() ||
        "Structured argument map created locally in your browser.",
      status: "Active",
      authorId: state.currentUserId,
      participants: [state.currentUserId],
      createdAt: now,
      rootArgumentId: rootId,
    };

    const newRootArg = {
      id: rootId,
      debateId,
      parentId: null,
      side: "thesis",
      text: cleanThesis,
      explanation: "",
      authorId: state.currentUserId,
      createdAt: now,
      updatedAt: now,
      sources: [],
      bookmarks: [],
      linkedIds: [],
    };

    setState((prev) => ({
      ...prev,
      debates: { ...prev.debates, [debateId]: newDebate },
      arguments: { ...prev.arguments, [rootId]: newRootArg },
      activities: [
        {
          id: generateId("act"),
          debateId,
          type: "created",
          userId: prev.currentUserId,
          targetArgumentId: rootId,
          targetSnippet: cleanThesis,
          detail: "Created new debate",
          createdAt: now,
        },
        ...prev.activities,
      ],
    }));

    setNewDebateModalOpen(false);
    setNewDebateTitle("");
    setNewDebateThesis("");
    setNewDebateDesc("");
    setActiveDebateId(debateId);
    setSelectedArgId(rootId);
    setScreen("workspace");
    toast.success("New debate created!");
  };

  // =========================================================================
  // DEBATE HUB / LIST VIEW (shown when user clicks Back or Debate Home)
  // =========================================================================
  if (screen === "hub" || !currentDebate || !focusedArgument) {
    const debateList = Object.values(state.debates);
    const activePersona = state.users[state.currentUserId];

    return (
      <div className="debate-page-shell">
        <div className="debate-hub">
          <div className="debate-hub__hero">
            <div>
              <span className="debate-eyebrow-tag">CDL Arena • Structured Debates</span>
              <h1>Explore Structured Discussions</h1>
              <p>
                Map complex topics into clear Pros and Cons, evaluate argument impact,
                attach credible sources, and trace multi-level reasoning.
              </p>
            </div>
            <div className="debate-hub__hero-actions">
              {activePersona && (
                <div className="hub-persona-badge">
                  <img src={activePersona.avatar} alt={activePersona.name} />
                  <span>Signed in as <b>{activePersona.name}</b></span>
                </div>
              )}
              <button
                type="button"
                className="debate-btn-secondary"
                onClick={handleResetMockData}
              >
                <RotateCcw size={15} />
                <span>Reset Data</span>
              </button>
              <button
                type="button"
                className="debate-btn-primary"
                onClick={() => setNewDebateModalOpen(true)}
              >
                <Plus size={16} />
                <span>New Debate</span>
              </button>
            </div>
          </div>

          <div className="debate-hub__grid">
            {debateList.map((deb) => {
              const debArgs = getDebateArguments(state.arguments, deb.id);
              const thesis = state.arguments[deb.rootArgumentId];
              const isActive = deb.status === "Active";

              return (
                <article
                  key={deb.id}
                  className="debate-hub-card"
                  onClick={() => handleOpenDebate(deb.id)}
                >
                  <div className="debate-hub-card__top">
                    <span
                      className={`debate-status-badge ${
                        isActive ? "is-active" : "is-closed"
                      }`}
                    >
                      {isActive ? <CheckCircle2 size={12} /> : <Lock size={12} />}
                      {deb.status}
                    </span>
                    <span className="debate-hub-card__date">
                      {formatFullDate(deb.createdAt)}
                    </span>
                  </div>

                  <h3>{deb.title}</h3>
                  <p className="debate-hub-card__desc">{deb.description}</p>

                  {thesis && (
                    <div className="debate-hub-card__thesis">
                      <span>Thesis:</span> {thesis.text}
                    </div>
                  )}

                  <div className="debate-hub-card__footer">
                    <div className="debate-hub-card__stats">
                      <span>
                        <GitBranch size={14} /> {debArgs.length} claims
                      </span>
                      <span>
                        <Users size={14} /> {deb.participants.length}
                      </span>
                    </div>
                    <span className="debate-hub-card__cta">
                      Open Debate <ArrowRight size={14} />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Create New Mock Debate Modal */}
        {newDebateModalOpen && (
          <div
            className="debate-modal-backdrop"
            onClick={() => setNewDebateModalOpen(false)}
          >
            <div
              className="debate-modal md"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
            >
              <div className="debate-modal__header">
                <div className="debate-modal__title">
                  <Sparkles size={19} />
                  <h3>Start a New Debate</h3>
                </div>
                <button
                  type="button"
                  className="debate-icon-btn sm"
                  onClick={() => setNewDebateModalOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <form
                onSubmit={handleCreateDebate}
                className="debate-modal__body settings-form"
              >
                <div className="settings-field">
                  <label htmlFor="new-deb-title">
                    Debate Title <span className="req">*</span>
                  </label>
                  <input
                    id="new-deb-title"
                    type="text"
                    value={newDebateTitle}
                    onChange={(e) => setNewDebateTitle(e.target.value)}
                    placeholder="e.g., Should cities ban private cars from downtown cores?"
                    required
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="new-deb-thesis">
                    Main Thesis Claim <span className="req">*</span>
                  </label>
                  <textarea
                    id="new-deb-thesis"
                    rows={2}
                    value={newDebateThesis}
                    onChange={(e) => setNewDebateThesis(e.target.value)}
                    placeholder="State the central proposition to debate..."
                    required
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="new-deb-desc">Description</label>
                  <textarea
                    id="new-deb-desc"
                    rows={2}
                    value={newDebateDesc}
                    onChange={(e) => setNewDebateDesc(e.target.value)}
                    placeholder="Optional framing or scope notes..."
                  />
                </div>
                <div className="debate-modal__footer">
                  <button
                    type="button"
                    className="debate-btn-secondary"
                    onClick={() => setNewDebateModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="debate-btn-primary">
                    Create Debate
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MAIN DEBATE WORKSPACE
  // =========================================================================
  const focusedImpact = calculateAverageImpact(
    focusedArgument.id,
    state.votes,
    state.currentUserId
  );
  const focusedCommentsCount = getCommentCount(state.comments, focusedArgument.id);
  const focusedAuthor = state.users[focusedArgument.authorId];
  const focusedBookmarked = (focusedArgument.bookmarks || []).includes(
    state.currentUserId
  );
  const focusedLinkedArgs = (focusedArgument.linkedIds || [])
    .map((lid) => state.arguments[lid])
    .filter(Boolean);

  // Fresh lookup for modals so live edits (like link/unlink) show immediately
  const activeCommentArg = commentArgId ? state.arguments[commentArgId] : null;
  const activeLinkArg = linkTargetArg ? state.arguments[linkTargetArg.id] : null;
  const deleteDescendantCount = deleteTargetArg
    ? findDescendants(state.arguments, deleteTargetArg.id).length
    : 0;

  return (
    <div className="debate-page-shell">
      <div className="debate-workspace">
        <DebateHeader
          debate={currentDebate}
          participants={debateParticipants}
          viewMode={viewMode}
          onToggleViewMode={setViewMode}
          onBack={() => setScreen("hub")}
          onShare={() => copyLinkToClipboard(focusedArgument.id)}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleSidebar={() => {
            setActivityFilterArgId(null);
            setSidebarOpen((prev) => !prev);
          }}
          onOpenSources={() => {
            setSidebarTab("sources");
            setSidebarOpen(true);
          }}
          onOpenActivity={() => {
            setActivityFilterArgId(null);
            setSidebarTab("activity");
            setSidebarOpen(true);
          }}
          onResetMockData={handleResetMockData}
        />

        {!isDebateActive && (
          <div className="debate-closed-banner">
            <Lock size={15} />
            <span>
              This debate is currently <strong>Closed</strong>. You can explore arguments,
              sources, and comments, or re-open it in Settings.
            </span>
            <button
              type="button"
              className="debate-btn-secondary sm"
              onClick={() => setSettingsOpen(true)}
            >
              Open Settings
            </button>
          </div>
        )}

        {/* Top Minimap */}
        <DebateMinimap
          rootArgument={rootThesis}
          argumentsMap={state.arguments}
          selectedId={focusedArgument.id}
          onSelectArgument={handleSelectArgument}
        />

        

        {viewMode === "tree" ? (
          <DebateTree
            rootArgument={rootThesis}
            state={state}
            selectedId={focusedArgument.id}
            onSelectArgument={handleSelectArgument}
            onOpenInColumns={(argId) => {
              handleSelectArgument(argId);
              setViewMode("columns");
            }}
          />
        ) : (
          <div className="debate-columns-workspace">
            {/* Focused Thesis or Selected Parent Card */}
            {editingArgId === focusedArgument.id ? (
              <div className="focused-edit-container">
                <ArgumentEditor
                  mode="edit"
                  side={focusedArgument.side}
                  initialData={focusedArgument}
                  onSubmit={(payload) => handleSaveEdit(focusedArgument.id, payload)}
                  onCancel={() => setEditingArgId(null)}
                />
              </div>
            ) : (
              <ThesisCard
                argument={focusedArgument}
                rootThesis={rootThesis}
                author={focusedAuthor}
                impactStats={focusedImpact}
                commentCount={focusedCommentsCount}
                proCount={childPros.length}
                conCount={childCons.length}
                isBookmarked={focusedBookmarked}
                isDebateActive={isDebateActive}
                currentUserId={state.currentUserId}
                linkedArguments={focusedLinkedArgs}
                onSelectThesis={handleSelectArgument}
                onSelectArgument={handleSelectArgument}
                onOpenComments={(id) => setCommentArgId(id)}
                onOpenImpactVote={handleVote}
                onEdit={(arg) => setEditingArgId(arg.id)}
                onToggleBookmark={handleToggleBookmark}
                onCopyLink={copyLinkToClipboard}
                onAttachSource={(arg) => setSourceTargetArg(arg)}
                onViewHistory={(argId) => {
                  setActivityFilterArgId(argId);
                  setSidebarTab("activity");
                  setSidebarOpen(true);
                }}
              />
            )}

            {/* Two Columns: Pros (Left) and Cons (Right) */}
            <ArgumentColumns
              parentArgument={focusedArgument}
              pros={childPros}
              cons={childCons}
              state={state}
              addingSide={addingSide}
              editingArgId={editingArgId}
              highlightedArgId={highlightedArgId}
              isDebateActive={isDebateActive}
              onStartAdd={(side) => {
                setEditingArgId(null);
                setAddingSide(side);
              }}
              onCancelAdd={() => setAddingSide(null)}
              onSubmitAdd={handleAddArgument}
              onSelectArgument={handleSelectArgument}
              onVote={handleVote}
              onSaveEdit={handleSaveEdit}
              onCancelEdit={() => setEditingArgId(null)}
              onStartEdit={(argId) => {
                setAddingSide(null);
                setEditingArgId(argId);
              }}
              onDelete={(arg) => setDeleteTargetArg(arg)}
              onToggleBookmark={handleToggleBookmark}
              onCopyLink={copyLinkToClipboard}
              onViewComments={(argId) => setCommentArgId(argId)}
              onViewHistory={(argId) => {
                setActivityFilterArgId(argId);
                setSidebarTab("activity");
                setSidebarOpen(true);
              }}
              onMoveArgument={(arg) => setMoveTargetArg(arg)}
              onLinkArgument={(arg) => setLinkTargetArg(arg)}
              onAttachSource={(arg) => setSourceTargetArg(arg)}
              onReportArgument={(arg) => setReportTargetArg(arg)}
            />
          </div>
        )}
      </div>

      {/* Comments Drawer */}
      <CommentPanel
        isOpen={Boolean(activeCommentArg)}
        argument={activeCommentArg}
        comments={
          activeCommentArg
            ? getCommentsForArgument(state.comments, activeCommentArg.id)
            : []
        }
        users={state.users}
        currentUserId={state.currentUserId}
        isDebateActive={isDebateActive}
        onClose={() => setCommentArgId(null)}
        onAddComment={handleAddComment}
        onEditComment={handleEditComment}
        onDeleteComment={handleDeleteComment}
      />

      {/* Discussion Sidebar Drawer */}
      {/* <DebateSidebar
        isOpen={sidebarOpen}
        activeTab={sidebarTab}
        onChangeTab={setSidebarTab}
        activityFilterArgId={activityFilterArgId}
        onClearActivityFilter={() => setActivityFilterArgId(null)}
        debate={currentDebate}
        state={state}
        onClose={() => setSidebarOpen(false)}
        onSelectArgument={handleSelectArgument}
        onOpenSettings={() => setSettingsOpen(true)}
        onRemoveSource={handleRemoveSource}
      /> */}

      {/* Modals */}
      <DeleteConfirmation
        argument={deleteTargetArg}
        descendantCount={deleteDescendantCount}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetArg(null)}
      />

      <DebateSettings
        key={currentDebate.id + currentDebate.status + (settingsOpen ? "_open" : "")}
        isOpen={settingsOpen}
        debate={currentDebate}
        users={state.users}
        currentUserId={state.currentUserId}
        onClose={() => setSettingsOpen(false)}
        onSaveSettings={handleSaveSettings}
        onSwitchUser={handleSwitchUser}
        onResetMockData={handleResetMockData}
      />

      <MoveArgumentModal
        key={moveTargetArg?.id || "move_none"}
        argument={moveTargetArg}
        argumentsMap={state.arguments}
        onConfirm={handleConfirmMove}
        onCancel={() => setMoveTargetArg(null)}
      />

      <LinkArgumentModal
        key={activeLinkArg?.id || "link_none"}
        argument={activeLinkArg}
        argumentsMap={state.arguments}
        onLink={handleLinkArgument}
        onUnlink={handleUnlinkArgument}
        onCancel={() => setLinkTargetArg(null)}
      />

      <AttachSourceModal
        key={sourceTargetArg?.id || "src_none"}
        argument={sourceTargetArg}
        onConfirm={handleAttachSource}
        onCancel={() => setSourceTargetArg(null)}
      />

      <ReportArgumentModal
        key={reportTargetArg?.id || "rep_none"}
        argument={reportTargetArg}
        onConfirm={handleSubmitReport}
        onCancel={() => setReportTargetArg(null)}
      />
    </div>
  );
}

export default DebatePage;
