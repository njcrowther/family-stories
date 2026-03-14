import { useNavigate } from 'react-router-dom';
import { useGallery } from '../hooks/useGallery';
import { useApp } from '../context/AppContext';
import GalleryCard from '../components/gallery/GalleryCard';

export default function GalleryPage() {
  const { publishedStories, loadSavedStory } = useGallery();
  const { state } = useApp();
  const navigate = useNavigate();

  const pendingCandidates = state.candidates.filter(c => c.status === 'pending');

  function handleOpenStory(story) {
    loadSavedStory(story);
    navigate('/story');
  }

  const hasAnything = publishedStories.length > 0 || pendingCandidates.length > 0;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-bark-900 mb-2">
          Your Story Library
        </h2>
        <p className="font-sans text-bark-500 text-sm">
          {hasAnything
            ? `${publishedStories.length} published · ${pendingCandidates.length} waiting`
            : 'Upload a document to get started.'
          }
        </p>
      </div>

      {!hasAnything && (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-parchment-100 mb-4">
            <span className="text-3xl">📚</span>
          </div>
          <h3 className="font-serif text-xl text-bark-700 mb-2">No stories yet</h3>
          <p className="font-sans text-sm text-bark-400 mb-6 max-w-xs mx-auto">
            Upload an ancestor document to find stories worth telling.
          </p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Upload a Document
          </button>
        </div>
      )}

      {/* Published Stories */}
      {publishedStories.length > 0 && (
        <section className="mb-10">
          <p className="font-sans text-xs text-bark-400 uppercase tracking-wider mb-3">
            Published Stories
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {publishedStories.map(story => (
              <GalleryCard
                key={story.id}
                story={story}
                onClick={() => handleOpenStory(story)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Story Candidates */}
      {pendingCandidates.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <p className="font-sans text-xs text-bark-400 uppercase tracking-wider">
              Story Candidates
            </p>
            <button
              onClick={() => navigate('/candidates')}
              className="font-sans text-xs text-parchment-600 hover:text-parchment-700 transition-colors"
            >
              Generate →
            </button>
          </div>
          <div className="space-y-2">
            {pendingCandidates.map(c => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-3 bg-white border border-bark-100 rounded-lg shadow-card">
                <div className={`
                  shrink-0 w-2 h-2 rounded-full
                  ${c.storyType === 'profile' ? 'bg-sage-400' : 'bg-parchment-400'}
                `} />
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-sm font-medium text-bark-800 truncate">{c.title}</p>
                  <p className="font-sans text-xs text-bark-400 truncate">{c.summary}</p>
                </div>
                <button
                  onClick={() => navigate('/candidates')}
                  className="font-sans text-xs text-bark-400 hover:text-bark-600 shrink-0 transition-colors"
                >
                  Generate
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
