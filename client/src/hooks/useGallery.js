import { useApp } from '../context/AppContext';

export function useGallery() {
  const { state, dispatch } = useApp();

  function saveStory(story) {
    dispatch({ type: 'SAVE_STORY', story });
  }

  function loadSavedStory(story) {
    dispatch({ type: 'LOAD_SAVED_STORY', story });
  }

  return {
    publishedStories: state.publishedStories,
    saveStory,
    loadSavedStory,
  };
}
