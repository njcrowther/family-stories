import { createContext, useContext, useReducer, useEffect } from 'react';

const GALLERY_KEY = 'familystories_gallery';

const initialState = {
  // Search
  searchQuery: '',
  searchResults: [],

  // Selection
  selectedAncestor: null,

  // Discovery
  moments: [],
  selectedMoment: null,
  storyType: 'event',

  // Generation / Story
  streamedStory: '',
  isGenerating: false,
  currentStoryMeta: null, // { ancestorName, momentTitle, storyType }

  // Gallery
  savedStories: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.query };

    case 'SET_SEARCH_RESULTS':
      return { ...state, searchResults: action.results };

    case 'SELECT_ANCESTOR':
      return {
        ...state,
        selectedAncestor: action.ancestor,
        moments: [],
        selectedMoment: null,
        streamedStory: '',
        storyType: 'event',
      };

    case 'SET_MOMENTS':
      return { ...state, moments: action.moments };

    case 'SELECT_MOMENT':
      return { ...state, selectedMoment: action.moment };

    case 'SET_STORY_TYPE':
      return { ...state, storyType: action.storyType };

    case 'START_GENERATION':
      return {
        ...state,
        isGenerating: true,
        streamedStory: '',
        currentStoryMeta: action.meta,
      };

    case 'APPEND_STORY_DELTA':
      return { ...state, streamedStory: state.streamedStory + action.delta };

    case 'GENERATION_COMPLETE':
      return { ...state, isGenerating: false };

    case 'SAVE_STORY': {
      const story = {
        id: `story-${Date.now()}`,
        ancestorName: state.currentStoryMeta?.ancestorName || state.selectedAncestor?.name || 'Unknown',
        storyType: state.currentStoryMeta?.storyType || state.storyType,
        momentTitle: state.currentStoryMeta?.momentTitle || state.selectedMoment?.title || '',
        body: state.streamedStory,
        savedAt: new Date().toISOString(),
      };
      const updated = [story, ...state.savedStories];
      try {
        localStorage.setItem(GALLERY_KEY, JSON.stringify(updated));
      } catch (e) {}
      return { ...state, savedStories: updated };
    }

    case 'LOAD_GALLERY': {
      try {
        const raw = localStorage.getItem(GALLERY_KEY);
        const stories = raw ? JSON.parse(raw) : [];
        return { ...state, savedStories: stories };
      } catch (e) {
        return state;
      }
    }

    case 'LOAD_SAVED_STORY':
      return {
        ...state,
        streamedStory: action.story.body,
        currentStoryMeta: {
          ancestorName: action.story.ancestorName,
          momentTitle: action.story.momentTitle,
          storyType: action.story.storyType,
        },
        isGenerating: false,
      };

    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    dispatch({ type: 'LOAD_GALLERY' });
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
