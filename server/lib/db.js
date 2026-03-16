/**
 * Data layer — wraps Supabase Postgres.
 * Falls back to the in-memory store when SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY
 * are not set in the environment.
 *
 * All functions are async and have the same signatures as store.js.
 */

const { randomUUID } = require('crypto');
const { getSupabase } = require('./supabaseClient');
const store = require('./store');

// ─── camelCase ↔ snake_case helpers ───────────────────────────────────────────

const CAMEL_TO_SNAKE = {
  userId: 'user_id',
  ancestorId: 'ancestor_id',
  documentId: 'document_id',
  candidateId: 'candidate_id',
  storyId: 'story_id',
  birthYear: 'birth_year',
  deathYear: 'death_year',
  photoUrl: 'photo_url',
  fsPid: 'fs_pid',
  fileName: 'file_name',
  fileType: 'file_type',
  parseStatus: 'parse_status',
  rawText: 'raw_text',
  storyType: 'story_type',
  rawExcerpt: 'raw_excerpt',
  ancestorName: 'ancestor_name',
  imageUrl: 'image_url',
  createdAt: 'created_at',
};

const SNAKE_TO_CAMEL = Object.fromEntries(
  Object.entries(CAMEL_TO_SNAKE).map(([k, v]) => [v, k])
);

function toSnake(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const result = {};
  for (const [k, v] of Object.entries(obj)) {
    result[CAMEL_TO_SNAKE[k] || k] = v;
  }
  return result;
}

function toCamel(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const result = {};
  for (const [k, v] of Object.entries(obj)) {
    result[SNAKE_TO_CAMEL[k] || k] = v;
  }
  return result;
}

// ─── Ancestor ──────────────────────────────────────────────────────────────────

async function getAncestor(userId) {
  const sb = getSupabase();
  if (!sb) return store.getAncestor(userId);

  const { data, error } = await sb
    .from('ancestors')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) throw error;
  return data[0] ? toCamel(data[0]) : null;
}

async function setAncestor(userId, ancestor) {
  const sb = getSupabase();
  if (!sb) return store.setAncestor(userId, ancestor);

  // Check if ancestor already exists for this user
  const { data: existing } = await sb
    .from('ancestors')
    .select('id')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const row = toSnake({ ...ancestor, userId });
  delete row.id;
  delete row.created_at;

  if (existing) {
    const { data, error } = await sb
      .from('ancestors')
      .update(row)
      .eq('id', existing.id)
      .select()
      .single();
    if (error) throw error;
    return toCamel(data);
  } else {
    const { data, error } = await sb
      .from('ancestors')
      .insert(row)
      .select()
      .single();
    if (error) throw error;
    return toCamel(data);
  }
}

async function updateAncestor(userId, fields) {
  const sb = getSupabase();
  if (!sb) return store.updateAncestor(userId, fields);

  const { data: existing } = await sb
    .from('ancestors')
    .select('id')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (!existing) return null;

  const { data, error } = await sb
    .from('ancestors')
    .update(toSnake(fields))
    .eq('id', existing.id)
    .select()
    .single();

  if (error) throw error;
  return data ? toCamel(data) : null;
}

// ─── Documents ────────────────────────────────────────────────────────────────

async function addDocument(userId, doc) {
  const sb = getSupabase();
  if (!sb) return store.addDocument(userId, doc);

  const row = toSnake({ ...doc, userId });
  delete row.id;
  delete row.created_at;

  const { data, error } = await sb
    .from('documents')
    .insert(row)
    .select()
    .single();

  if (error) throw error;
  return toCamel(data);
}

async function getDocuments(userId) {
  const sb = getSupabase();
  if (!sb) return store.getDocuments(userId);

  const { data, error } = await sb
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(toCamel);
}

async function getDocument(userId, docId) {
  const sb = getSupabase();
  if (!sb) return store.getDocument(userId, docId);

  const { data, error } = await sb
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .eq('id', docId)
    .single();

  if (error) return null;
  return toCamel(data);
}

async function updateDocument(userId, docId, fields) {
  const sb = getSupabase();
  if (!sb) return store.updateDocument(userId, docId, fields);

  const { data, error } = await sb
    .from('documents')
    .update(toSnake(fields))
    .eq('user_id', userId)
    .eq('id', docId)
    .select()
    .single();

  if (error) throw error;
  return data ? toCamel(data) : null;
}

// ─── Candidates ───────────────────────────────────────────────────────────────

async function addCandidates(userId, candidates) {
  const sb = getSupabase();
  if (!sb) return store.addCandidates(userId, candidates);

  const rows = candidates.map(c => {
    const row = toSnake({ ...c, userId });
    delete row.id;
    delete row.created_at;
    return row;
  });

  const { data, error } = await sb
    .from('story_candidates')
    .insert(rows)
    .select();

  if (error) throw error;
  return (data || []).map(toCamel);
}

async function getCandidates(userId, { documentId } = {}) {
  const sb = getSupabase();
  if (!sb) return store.getCandidates(userId, { documentId });

  let query = sb
    .from('story_candidates')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (documentId) query = query.eq('document_id', documentId);

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(toCamel);
}

async function getCandidate(userId, candidateId) {
  const sb = getSupabase();
  if (!sb) return store.getCandidate(userId, candidateId);

  const { data, error } = await sb
    .from('story_candidates')
    .select('*')
    .eq('user_id', userId)
    .eq('id', candidateId)
    .single();

  if (error) return null;
  return toCamel(data);
}

async function updateCandidate(userId, candidateId, fields) {
  const sb = getSupabase();
  if (!sb) return store.updateCandidate(userId, candidateId, fields);

  const { data, error } = await sb
    .from('story_candidates')
    .update(toSnake(fields))
    .eq('user_id', userId)
    .eq('id', candidateId)
    .select()
    .single();

  if (error) throw error;
  return data ? toCamel(data) : null;
}

// ─── Stories ──────────────────────────────────────────────────────────────────

async function addStory(userId, story) {
  const sb = getSupabase();
  if (!sb) return store.addStory(userId, story);

  const { images, ...storyFields } = story;
  const row = toSnake({ ...storyFields, userId });
  delete row.id;
  delete row.created_at;

  const { data, error } = await sb
    .from('stories')
    .insert(row)
    .select()
    .single();

  if (error) throw error;
  return { ...toCamel(data), images: images || [] };
}

async function getStories(userId) {
  const sb = getSupabase();
  if (!sb) return store.getStories(userId);

  const { data, error } = await sb
    .from('stories')
    .select('*, story_images(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(row => ({
    ...toCamel(row),
    images: (row.story_images || []).map(toCamel),
    story_images: undefined,
  }));
}

async function getStory(userId, storyId) {
  const sb = getSupabase();
  if (!sb) return store.getStory(userId, storyId);

  const { data, error } = await sb
    .from('stories')
    .select('*, story_images(*)')
    .eq('user_id', userId)
    .eq('id', storyId)
    .single();

  if (error) return null;
  return {
    ...toCamel(data),
    images: (data.story_images || []).map(toCamel),
    story_images: undefined,
  };
}

async function updateStory(userId, storyId, fields) {
  const sb = getSupabase();
  if (!sb) return store.updateStory(userId, storyId, fields);

  const { images, ...storyFields } = fields;

  if (Object.keys(storyFields).length > 0) {
    await sb
      .from('stories')
      .update(toSnake(storyFields))
      .eq('user_id', userId)
      .eq('id', storyId);
  }

  if (images && images.length > 0) {
    // Delete existing images and re-insert to avoid upsert complexity
    await sb.from('story_images').delete().eq('story_id', storyId);
    const imageRows = images.map((img, i) => ({
      story_id: storyId,
      image_url: img.url || img.imageUrl || null,
      prompt: img.prompt || null,
      position: img.position || (i + 1),
      placeholder: img.placeholder || false,
    }));
    await sb.from('story_images').insert(imageRows);
  }

  return getStory(userId, storyId);
}

module.exports = {
  randomUUID,
  getAncestor, setAncestor, updateAncestor,
  addDocument, getDocuments, getDocument, updateDocument,
  addCandidates, getCandidates, getCandidate, updateCandidate,
  addStory, getStories, getStory, updateStory,
};
