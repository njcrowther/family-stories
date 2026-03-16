import { createContext, useContext, useReducer, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

// ─── Session ID ───────────────────────────────────────────────────────────────

function getLocalSessionId() {
  let id = localStorage.getItem('familystories_session_id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('familystories_session_id', id);
  }
  return id;
}

// v2 key avoids loading old prototype data (shape changed: body→content, momentTitle→title)
const GALLERY_KEY = 'familystories_gallery_v2';

// ─── Initial state ────────────────────────────────────────────────────────────

const initialState = {
  // Use localStorage UUID initially; replaced with Supabase user.id once anon session resolves
  sessionId: getLocalSessionId(),
  sessionReady: !supabase, // true immediately if Supabase not configured

  // Step 1: Upload
  documents: [],

  // Step 2: Ancestor
  ancestor: null,

  // Step 3: Candidates
  candidates: [],
  selectedCandidateIds: [],

  // Steps 4+5: Generation + Story
  streamedStory: '',
  isStreaming: false,
  currentStoryMeta: null, // { title, storyType, ancestorName, storyId }

  // Gallery (localStorage)
  publishedStories: [],
};

// ─── Reducer ──────────────────────────────────────────────────────────────────

function reducer(state, action) {
  switch (action.type) {

    // Session
    case 'SET_SESSION_ID':
      return { ...state, sessionId: action.sessionId };
    case 'SET_SESSION_READY':
      return { ...state, sessionReady: true };

    // Documents
    case 'ADD_DOCUMENT':
      return { ...state, documents: [...state.documents, action.document] };
    case 'UPDATE_DOCUMENT': {
      const docs = state.documents.map(d =>
        d.id === action.id ? { ...d, ...action.fields } : d
      );
      return { ...state, documents: docs };
    }
    case 'SET_DOCUMENTS':
      return { ...state, documents: action.documents };

    // Ancestor
    case 'SET_ANCESTOR':
      return { ...state, ancestor: action.ancestor };

    // Candidates
    case 'SET_CANDIDATES':
      return { ...state, candidates: action.candidates };
    case 'UPDATE_CANDIDATE': {
      const cs = state.candidates.map(c =>
        c.id === action.id ? { ...c, ...action.fields } : c
      );
      return { ...state, candidates: cs };
    }
    case 'TOGGLE_CANDIDATE': {
      const id = action.id;
      const selected = state.selectedCandidateIds.includes(id)
        ? state.selectedCandidateIds.filter(x => x !== id)
        : [...state.selectedCandidateIds, id];
      return { ...state, selectedCandidateIds: selected };
    }
    case 'SET_SELECTED_CANDIDATES':
      return { ...state, selectedCandidateIds: action.ids };

    // Generation / streaming
    case 'START_STREAM':
      return {
        ...state,
        isStreaming: true,
        streamedStory: '',
        currentStoryMeta: action.meta,
      };
    case 'APPEND_STORY_DELTA':
      return { ...state, streamedStory: state.streamedStory + action.delta };
    case 'STREAM_COMPLETE':
      return { ...state, isStreaming: false };

    // Gallery
    case 'SAVE_STORY': {
      const story = {
        id: action.story.id || `story-${Date.now()}`,
        title: action.story.title || state.currentStoryMeta?.title || '',
        ancestorName: action.story.ancestorName || state.ancestor?.name || '',
        storyType: action.story.storyType || state.currentStoryMeta?.storyType || 'event',
        content: action.story.content || state.streamedStory,
        images: action.story.images || [],
        savedAt: new Date().toISOString(),
      };
      const updated = [story, ...state.publishedStories.filter(s => s.id !== story.id)];
      try { localStorage.setItem(GALLERY_KEY, JSON.stringify(updated)); } catch {}
      return { ...state, publishedStories: updated };
    }
    case 'LOAD_GALLERY': {
      try {
        const raw = localStorage.getItem(GALLERY_KEY);
        return { ...state, publishedStories: raw ? JSON.parse(raw) : [] };
      } catch {
        return state;
      }
    }
    case 'LOAD_SAVED_STORY':
      return {
        ...state,
        streamedStory: action.story.content || '',
        isStreaming: false,
        currentStoryMeta: {
          title: action.story.title,
          storyType: action.story.storyType,
          ancestorName: action.story.ancestorName,
          storyId: action.story.id,
        },
      };

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    // Load gallery from localStorage
    dispatch({ type: 'LOAD_GALLERY' });

    // Initialize Supabase anonymous session if configured
    if (!supabase) return;

    async function initSession() {
      try {
        // Reuse existing session if one is already active
        const { data: { session } } = await supabase.auth.getSession();

        if (session?.user) {
          dispatch({ type: 'SET_SESSION_ID', sessionId: session.user.id });
          localStorage.setItem('familystories_session_id', session.user.id);
        } else {
          // Create a new anonymous session
          const { data, error } = await supabase.auth.signInAnonymously();
          if (error) throw error;
          dispatch({ type: 'SET_SESSION_ID', sessionId: data.user.id });
          localStorage.setItem('familystories_session_id', data.user.id);
        }
      } catch (err) {
        console.warn('[auth] Anonymous sign-in failed, using local session ID:', err.message);
      } finally {
        dispatch({ type: 'SET_SESSION_READY' });
      }
    }

    initSession();
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
