import { useApp } from '../context/AppContext';

export function useGallery() {
  const { state, dispatch } = useApp();

  function saveStory() {
    dispatch({ type: 'SAVE_STORY' });
  }

  function loadSavedStory(story) {
    dispatch({ type: 'LOAD_SAVED_STORY', story });
  }

  return {
    savedStories: state.savedStories,
    saveStory,
    loadSavedStory,
  };
}
