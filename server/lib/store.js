/**
 * In-memory session store for Phase I (anonymous sessions).
 * Each session is identified by a UUID stored in the browser's localStorage
 * and passed as the X-Session-ID header.
 *
 * Replace per-entity lookups with Supabase queries once auth is wired up.
 */

const { randomUUID } = require('crypto');

const sessions = new Map();

function getOrCreate(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      ancestor: null,
      documents: [],
      candidates: [],
      stories: [],
    });
  }
  return sessions.get(sessionId);
}

// ── Ancestor ──────────────────────────────────────────────────────────────────

function getAncestor(sessionId) {
  return getOrCreate(sessionId).ancestor;
}

function setAncestor(sessionId, ancestor) {
  const s = getOrCreate(sessionId);
  s.ancestor = ancestor;
  return ancestor;
}

function updateAncestor(sessionId, fields) {
  const s = getOrCreate(sessionId);
  if (!s.ancestor) return null;
  s.ancestor = { ...s.ancestor, ...fields };
  return s.ancestor;
}

// ── Documents ─────────────────────────────────────────────────────────────────

function addDocument(sessionId, doc) {
  const s = getOrCreate(sessionId);
  s.documents.push(doc);
  return doc;
}

function getDocuments(sessionId) {
  return getOrCreate(sessionId).documents;
}

function getDocument(sessionId, docId) {
  return getOrCreate(sessionId).documents.find(d => d.id === docId) || null;
}

function updateDocument(sessionId, docId, fields) {
  const s = getOrCreate(sessionId);
  const doc = s.documents.find(d => d.id === docId);
  if (!doc) return null;
  Object.assign(doc, fields);
  return doc;
}

// ── Candidates ────────────────────────────────────────────────────────────────

function addCandidates(sessionId, candidates) {
  const s = getOrCreate(sessionId);
  s.candidates.push(...candidates);
  return candidates;
}

function getCandidates(sessionId, { documentId } = {}) {
  const all = getOrCreate(sessionId).candidates;
  if (documentId) return all.filter(c => c.documentId === documentId);
  return all;
}

function getCandidate(sessionId, candidateId) {
  return getOrCreate(sessionId).candidates.find(c => c.id === candidateId) || null;
}

function updateCandidate(sessionId, candidateId, fields) {
  const s = getOrCreate(sessionId);
  const c = s.candidates.find(c => c.id === candidateId);
  if (!c) return null;
  Object.assign(c, fields);
  return c;
}

// ── Stories ───────────────────────────────────────────────────────────────────

function addStory(sessionId, story) {
  const s = getOrCreate(sessionId);
  s.stories.push(story);
  return story;
}

function getStories(sessionId) {
  return getOrCreate(sessionId).stories;
}

function getStory(sessionId, storyId) {
  return getOrCreate(sessionId).stories.find(s => s.id === storyId) || null;
}

function updateStory(sessionId, storyId, fields) {
  const s = getOrCreate(sessionId);
  const story = s.stories.find(s => s.id === storyId);
  if (!story) return null;
  Object.assign(story, fields);
  return story;
}

module.exports = {
  randomUUID,
  getOrCreate,
  getAncestor, setAncestor, updateAncestor,
  addDocument, getDocuments, getDocument, updateDocument,
  addCandidates, getCandidates, getCandidate, updateCandidate,
  addStory, getStories, getStory, updateStory,
};
