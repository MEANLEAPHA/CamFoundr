import { IMPACT_LABELS } from "./mockDebateData.js";

export function generateId(prefix = "id") {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function normalizeUrl(rawUrl) {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidUrl(rawUrl) {
  const normalized = normalizeUrl(rawUrl);
  if (!normalized) return false;
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function formatRelativeTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function formatFullDate(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function snippet(text, maxLen = 75) {
  if (!text) return "";
  return text.length > maxLen ? `${text.slice(0, maxLen).trim()}...` : text;
}

export function findArgument(argumentsMap, argumentId) {
  if (!argumentsMap || !argumentId) return null;
  return argumentsMap[argumentId] || null;
}

export function getDebateArguments(argumentsMap, debateId) {
  return Object.values(argumentsMap || {}).filter((arg) => arg.debateId === debateId);
}

export function getChildren(argumentsMap, parentId) {
  return Object.values(argumentsMap || {})
    .filter((arg) => arg.parentId === parentId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

export function getChildrenBySide(argumentsMap, parentId, side) {
  return getChildren(argumentsMap, parentId).filter((arg) => arg.side === side);
}

export function findDescendants(argumentsMap, rootId) {
  const result = [];
  const visited = new Set([rootId]);
  const queue = [rootId];

  while (queue.length > 0) {
    const currentId = queue.shift();
    const children = getChildren(argumentsMap, currentId);
    for (const child of children) {
      if (!visited.has(child.id)) {
        visited.add(child.id);
        result.push(child);
        queue.push(child.id);
      }
    }
  }
  return result;
}

export function findArgumentPath(argumentsMap, argumentId) {
  const path = [];
  let cursor = findArgument(argumentsMap, argumentId);
  const guard = new Set();

  while (cursor && !guard.has(cursor.id)) {
    guard.add(cursor.id);
    path.unshift(cursor);
    cursor = cursor.parentId ? findArgument(argumentsMap, cursor.parentId) : null;
  }
  return path;
}

export function calculateAverageImpact(argumentId, votes = [], currentUserId = null) {
  const argVotes = votes.filter((v) => v.argumentId === argumentId);
  const count = argVotes.length;
  const average =
    count > 0
      ? Number((argVotes.reduce((sum, v) => sum + Number(v.score || 0), 0) / count).toFixed(1))
      : 0;
  const userVote = currentUserId
    ? argVotes.find((v) => v.userId === currentUserId)
    : null;
  return {
    average,
    count,
    userScore: userVote ? userVote.score : null,
  };
}

export function getCommentsForArgument(commentsMap, argumentId) {
  return Object.values(commentsMap || {})
    .filter((c) => c.argumentId === argumentId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

export function getCommentCount(commentsMap, argumentId) {
  return Object.values(commentsMap || {}).filter((c) => c.argumentId === argumentId).length;
}

export function searchArguments(argumentsMap, debateId, query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return [];
  return getDebateArguments(argumentsMap, debateId).filter(
    (arg) =>
      arg.text.toLowerCase().includes(q) ||
      (arg.explanation && arg.explanation.toLowerCase().includes(q))
  );
}

export function getAllDiscussionSources(argumentsMap, debateId) {
  const sources = [];
  const args = getDebateArguments(argumentsMap, debateId);
  for (const arg of args) {
    for (const src of arg.sources || []) {
      sources.push({
        ...src,
        argumentId: arg.id,
        argumentText: arg.text,
        argumentSide: arg.side,
      });
    }
  }
  return sources.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getParticipantStats(state, debateId) {
  const debate = state.debates[debateId];
  if (!debate) return [];
  const debateArgs = getDebateArguments(state.arguments, debateId);
  const debateArgIds = new Set(debateArgs.map((a) => a.id));
  const debateComments = Object.values(state.comments).filter((c) =>
    debateArgIds.has(c.argumentId)
  );
  const debateVotes = state.votes.filter((v) => debateArgIds.has(v.argumentId));

  return debate.participants
    .map((uid) => state.users[uid])
    .filter(Boolean)
    .map((user) => ({
      ...user,
      argumentsCount: debateArgs.filter((a) => a.authorId === user.id).length,
      commentsCount: debateComments.filter((c) => c.userId === user.id).length,
      votesCount: debateVotes.filter((v) => v.userId === user.id).length,
    }));
}

function appendActivity(state, { debateId, type, userId, targetArgumentId, targetSnippet, detail }) {
  const entry = {
    id: generateId("act"),
    debateId,
    type,
    userId,
    targetArgumentId,
    targetSnippet: snippet(targetSnippet, 80),
    detail,
    createdAt: new Date().toISOString(),
  };
  return [entry, ...state.activities];
}

function ensureParticipant(debates, debateId, userId) {
  const debate = debates[debateId];
  if (!debate || debate.participants.includes(userId)) return debates;
  return {
    ...debates,
    [debateId]: {
      ...debate,
      participants: [...debate.participants, userId],
    },
  };
}

export function addArgument(state, { debateId, parentId, side, text, explanation = "", source = null, authorId }) {
  const cleanText = (text || "").trim();
  if (!cleanText) {
    return { state, error: "Argument text cannot be empty." };
  }

  // Prevent duplicate siblings on the same parent & side
  const siblings = getChildrenBySide(state.arguments, parentId, side);
  const isDuplicate = siblings.some(
    (s) => s.text.trim().toLowerCase() === cleanText.toLowerCase()
  );
  if (isDuplicate) {
    return { state, error: "A similar argument already exists under this branch." };
  }

  const now = new Date().toISOString();
  const newId = generateId("arg");
  const sources = [];
  if (source && source.url && isValidUrl(source.url)) {
    sources.push({
      id: generateId("src"),
      title: (source.title || "").trim() || normalizeUrl(source.url),
      url: normalizeUrl(source.url),
      description: (source.description || "").trim(),
      addedBy: authorId,
      createdAt: now,
    });
  }

  const newArg = {
    id: newId,
    debateId,
    parentId,
    side,
    text: cleanText,
    explanation: (explanation || "").trim(),
    authorId,
    createdAt: now,
    updatedAt: now,
    sources,
    bookmarks: [],
    linkedIds: [],
  };

  const nextDebates = ensureParticipant(state.debates, debateId, authorId);
  let nextActivities = appendActivity(state, {
    debateId,
    type: "created",
    userId: authorId,
    targetArgumentId: newId,
    targetSnippet: cleanText,
    detail: `Added ${side === "pro" ? "Pro" : "Con"} argument`,
  });

  if (sources.length > 0) {
    nextActivities = [
      {
        id: generateId("act"),
        debateId,
        type: "source",
        userId: authorId,
        targetArgumentId: newId,
        targetSnippet: cleanText,
        detail: `Attached source: ${sources[0].title}`,
        createdAt: now,
      },
      ...nextActivities,
    ];
  }

  return {
    newArgumentId: newId,
    state: {
      ...state,
      debates: nextDebates,
      arguments: {
        ...state.arguments,
        [newId]: newArg,
      },
      activities: nextActivities,
    },
  };
}

export function editArgument(state, { argumentId, text, explanation = "", userId }) {
  const existing = state.arguments[argumentId];
  if (!existing) return { state, error: "Argument not found." };
  const cleanText = (text || "").trim();
  if (!cleanText) return { state, error: "Argument text cannot be empty." };

  const updated = {
    ...existing,
    text: cleanText,
    explanation: (explanation || "").trim(),
    updatedAt: new Date().toISOString(),
  };

  return {
    state: {
      ...state,
      arguments: {
        ...state.arguments,
        [argumentId]: updated,
      },
      activities: appendActivity(state, {
        debateId: existing.debateId,
        type: "edited",
        userId,
        targetArgumentId: argumentId,
        targetSnippet: cleanText,
        detail: existing.side === "thesis" ? "Updated main thesis" : "Edited argument",
      }),
    },
  };
}

export function deleteArgumentSubtree(state, { argumentId, userId }) {
  const target = state.arguments[argumentId];
  if (!target) return { state, error: "Argument not found." };
  if (target.side === "thesis" || !target.parentId) {
    return { state, error: "The root thesis cannot be deleted." };
  }

  const descendants = findDescendants(state.arguments, argumentId);
  const removeIds = new Set([argumentId, ...descendants.map((d) => d.id)]);

  const nextArguments = {};
  for (const [id, arg] of Object.entries(state.arguments)) {
    if (!removeIds.has(id)) {
      nextArguments[id] = {
        ...arg,
        linkedIds: (arg.linkedIds || []).filter((lid) => !removeIds.has(lid)),
      };
    }
  }

  const nextComments = {};
  for (const [cid, c] of Object.entries(state.comments)) {
    if (!removeIds.has(c.argumentId)) {
      nextComments[cid] = c;
    }
  }

  const nextVotes = state.votes.filter((v) => !removeIds.has(v.argumentId));

  const nextActivities = appendActivity(state, {
    debateId: target.debateId,
    type: "deleted",
    userId,
    targetArgumentId: target.parentId,
    targetSnippet: target.text,
    detail:
      descendants.length > 0
        ? `Deleted argument and ${descendants.length} descendant${descendants.length === 1 ? "" : "s"}`
        : "Deleted argument",
  });

  return {
    removedIds: removeIds,
    fallbackParentId: target.parentId,
    state: {
      ...state,
      arguments: nextArguments,
      comments: nextComments,
      votes: nextVotes,
      activities: nextActivities,
    },
  };
}

export function moveArgument(state, { argumentId, newParentId, newSide, userId }) {
  const target = state.arguments[argumentId];
  const newParent = state.arguments[newParentId];
  if (!target || !newParent) {
    return { state, error: "Invalid argument or destination parent." };
  }
  if (target.side === "thesis" || !target.parentId) {
    return { state, error: "The main thesis cannot be moved." };
  }
  if (argumentId === newParentId) {
    return { state, error: "Cannot move an argument under itself." };
  }
  const descendants = findDescendants(state.arguments, argumentId);
  if (descendants.some((d) => d.id === newParentId)) {
    return { state, error: "Cannot move an argument under one of its own descendants." };
  }
  if (target.parentId === newParentId && target.side === newSide) {
    return { state, error: "Argument is already on that branch." };
  }

  const updated = {
    ...target,
    parentId: newParentId,
    side: newSide,
    updatedAt: new Date().toISOString(),
  };

  return {
    state: {
      ...state,
      arguments: {
        ...state.arguments,
        [argumentId]: updated,
      },
      activities: appendActivity(state, {
        debateId: target.debateId,
        type: "moved",
        userId,
        targetArgumentId: argumentId,
        targetSnippet: target.text,
        detail: `Moved as ${newSide.toUpperCase()} under "${snippet(newParent.text, 40)}"`,
      }),
    },
  };
}

export function linkArgument(state, { argumentId, targetArgumentId, userId }) {
  const arg = state.arguments[argumentId];
  const linkedTarget = state.arguments[targetArgumentId];
  if (!arg || !linkedTarget) return { state, error: "Argument not found." };
  if (argumentId === targetArgumentId) return { state, error: "Cannot link an argument to itself." };

  const currentLinks = arg.linkedIds || [];
  if (currentLinks.includes(targetArgumentId)) {
    return { state, error: "This argument is already linked." };
  }

  return {
    state: {
      ...state,
      arguments: {
        ...state.arguments,
        [argumentId]: {
          ...arg,
          linkedIds: [...currentLinks, targetArgumentId],
        },
      },
      activities: appendActivity(state, {
        debateId: arg.debateId,
        type: "linked",
        userId,
        targetArgumentId: argumentId,
        targetSnippet: arg.text,
        detail: `Linked to "${snippet(linkedTarget.text, 45)}"`,
      }),
    },
  };
}

export function unlinkArgument(state, { argumentId, targetArgumentId }) {
  const arg = state.arguments[argumentId];
  if (!arg) return state;
  return {
    ...state,
    arguments: {
      ...state.arguments,
      [argumentId]: {
        ...arg,
        linkedIds: (arg.linkedIds || []).filter((id) => id !== targetArgumentId),
      },
    },
  };
}

export function toggleBookmark(state, { argumentId, userId }) {
  const arg = state.arguments[argumentId];
  if (!arg) return { state, isBookmarked: false };
  const bookmarks = arg.bookmarks || [];
  const exists = bookmarks.includes(userId);
  const nextBookmarks = exists
    ? bookmarks.filter((uid) => uid !== userId)
    : [...bookmarks, userId];

  return {
    isBookmarked: !exists,
    state: {
      ...state,
      arguments: {
        ...state.arguments,
        [argumentId]: {
          ...arg,
          bookmarks: nextBookmarks,
        },
      },
    },
  };
}

export function attachSource(state, { argumentId, title, url, description = "", userId }) {
  const arg = state.arguments[argumentId];
  if (!arg) return { state, error: "Argument not found." };
  if (!isValidUrl(url)) return { state, error: "Please enter a valid http/https URL." };

  const cleanUrl = normalizeUrl(url);
  const cleanTitle = (title || "").trim() || cleanUrl;
  const newSource = {
    id: generateId("src"),
    title: cleanTitle,
    url: cleanUrl,
    description: (description || "").trim(),
    addedBy: userId,
    createdAt: new Date().toISOString(),
  };

  return {
    state: {
      ...state,
      debates: ensureParticipant(state.debates, arg.debateId, userId),
      arguments: {
        ...state.arguments,
        [argumentId]: {
          ...arg,
          sources: [...(arg.sources || []), newSource],
        },
      },
      activities: appendActivity(state, {
        debateId: arg.debateId,
        type: "source",
        userId,
        targetArgumentId: argumentId,
        targetSnippet: arg.text,
        detail: `Attached source: ${cleanTitle}`,
      }),
    },
  };
}

export function removeSource(state, { argumentId, sourceId }) {
  const arg = state.arguments[argumentId];
  if (!arg) return state;
  return {
    ...state,
    arguments: {
      ...state.arguments,
      [argumentId]: {
        ...arg,
        sources: (arg.sources || []).filter((s) => s.id !== sourceId),
      },
    },
  };
}

export function submitVote(state, { argumentId, userId, score }) {
  const arg = state.arguments[argumentId];
  if (!arg) return state;
  const numericScore = Math.max(0, Math.min(4, Number(score)));

  const existingIndex = state.votes.findIndex(
    (v) => v.argumentId === argumentId && v.userId === userId
  );

  let nextVotes;
  let actionText;
  if (existingIndex >= 0) {
    nextVotes = state.votes.map((v, idx) =>
      idx === existingIndex ? { ...v, score: numericScore } : v
    );
    actionText = `Updated impact vote to ${numericScore}/4 (${IMPACT_LABELS[numericScore].label})`;
  } else {
    nextVotes = [
      ...state.votes,
      {
        id: generateId("vote"),
        argumentId,
        userId,
        score: numericScore,
      },
    ];
    actionText = `Rated impact ${numericScore}/4 (${IMPACT_LABELS[numericScore].label})`;
  }

  return {
    ...state,
    debates: ensureParticipant(state.debates, arg.debateId, userId),
    votes: nextVotes,
    activities: appendActivity(state, {
      debateId: arg.debateId,
      type: "vote",
      userId,
      targetArgumentId: argumentId,
      targetSnippet: arg.text,
      detail: actionText,
    }),
  };
}

export function addComment(state, { argumentId, parentCommentId = null, userId, text }) {
  const arg = state.arguments[argumentId];
  const cleanText = (text || "").trim();
  if (!arg) return { state, error: "Argument not found." };
  if (!cleanText) return { state, error: "Comment cannot be empty." };

  const newComment = {
    id: generateId("cmt"),
    argumentId,
    parentCommentId,
    userId,
    text: cleanText,
    createdAt: new Date().toISOString(),
    updatedAt: null,
  };

  return {
    state: {
      ...state,
      debates: ensureParticipant(state.debates, arg.debateId, userId),
      comments: {
        ...state.comments,
        [newComment.id]: newComment,
      },
      activities: appendActivity(state, {
        debateId: arg.debateId,
        type: "comment",
        userId,
        targetArgumentId: argumentId,
        targetSnippet: arg.text,
        detail: parentCommentId ? "Replied to a comment" : "Commented on argument",
      }),
    },
  };
}

export function editComment(state, { commentId, text }) {
  const existing = state.comments[commentId];
  const cleanText = (text || "").trim();
  if (!existing) return { state, error: "Comment not found." };
  if (!cleanText) return { state, error: "Comment cannot be empty." };

  return {
    state: {
      ...state,
      comments: {
        ...state.comments,
        [commentId]: {
          ...existing,
          text: cleanText,
          updatedAt: new Date().toISOString(),
        },
      },
    },
  };
}

export function deleteComment(state, { commentId }) {
  const target = state.comments[commentId];
  if (!target) return state;

  // Cascade delete child replies under this comment
  const toRemove = new Set([commentId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const c of Object.values(state.comments)) {
      if (c.parentCommentId && toRemove.has(c.parentCommentId) && !toRemove.has(c.id)) {
        toRemove.add(c.id);
        changed = true;
      }
    }
  }

  const nextComments = {};
  for (const [id, c] of Object.entries(state.comments)) {
    if (!toRemove.has(id)) nextComments[id] = c;
  }

  return {
    ...state,
    comments: nextComments,
  };
}
