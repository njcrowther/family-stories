import { useNavigate } from 'react-router-dom';
import { useGallery } from '../hooks/useGallery';
import { useApp } from '../context/AppContext';
import GalleryCard from '../components/gallery/GalleryCard';

export default function GalleryPage() {
  const { savedStories, loadSavedStory } = useGallery();
  const navigate = useNavigate();

  function handleOpen(story) {
    loadSavedStory(story);
    navigate('/story');
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-bark-900 mb-2">
          Your Story Gallery
        </h2>
        <p className="font-sans text-bark-500 text-sm">
          {savedStories.length > 0
            ? `${savedStories.length} stor${savedStories.length === 1 ? 'y' : 'ies'} saved`
            : 'Stories you save will appear here.'
          }
        </p>
      </div>

      {savedStories.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-parchment-100 mb-4">
            <span className="text-3xl">📚</span>
          </div>
          <h3 className="font-serif text-xl text-bark-700 mb-2">No stories yet</h3>
          <p className="font-sans text-sm text-bark-400 mb-6 max-w-xs mx-auto">
            Generate a story and save it to build your family story collection.
          </p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Find an Ancestor
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {savedStories.map(story => (
            <GalleryCard
              key={story.id}
              story={story}
              onClick={() => handleOpen(story)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
