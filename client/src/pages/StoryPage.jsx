import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useGallery } from '../hooks/useGallery';
import StoryDisplay from '../components/story/StoryDisplay';

export default function StoryPage() {
  const { state, dispatch } = useApp();
  const { saveStory } = useGallery();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [generatingImages, setGeneratingImages] = useState(false);
  const [images, setImages] = useState([]);

  const meta = state.currentStoryMeta;
  const story = state.streamedStory;
  const isStreaming = state.isStreaming;

  // Fetch images for current story if it has a storyId
  useEffect(() => {
    if (meta?.storyId && !isStreaming && story.length > 50) {
      generateImages(meta.storyId);
    }
  }, [meta?.storyId, isStreaming]);

  async function generateImages(storyId) {
    setGeneratingImages(true);
    try {
      const res = await fetch('/api/images/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': state.sessionId,
        },
        body: JSON.stringify({ storyId, count: 2 }),
      });
      const { images: imgs } = await res.json();
      setImages(imgs || []);
    } catch (err) {
      console.error('[StoryPage] Image generation failed:', err);
    } finally {
      setGeneratingImages(false);
    }
  }

  if (!story && !isStreaming) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="font-sans text-bark-400">No story to show. Go back to generate one.</p>
        <button onClick={() => navigate('/candidates')} className="btn-ghost mt-4">
          Browse Candidates
        </button>
      </div>
    );
  }

  function handleSave() {
    saveStory({
      id: meta?.storyId,
      title: meta?.title,
      ancestorName: meta?.ancestorName,
      storyType: meta?.storyType,
      content: story,
      images,
    });
    setSaved(true);
  }

  const storyTypeLabel = meta?.storyType === 'profile' ? 'Life Portrait' : 'Story Moment';

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 pb-24">
      {/* Story header */}
      <div className="mb-10 text-center">
        {meta?.ancestorName && (
          <p className="font-sans text-sm text-bark-400 uppercase tracking-wider mb-2">
            {storyTypeLabel} · {meta.ancestorName}
          </p>
        )}
        {meta?.title && (
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-bark-900 leading-tight">
            {meta.title}
          </h1>
        )}
        <div className="mt-4 h-px bg-gradient-to-r from-transparent via-parchment-300 to-transparent" />
      </div>

      {/* Story body with images */}
      <StoryDisplay story={story} isStreaming={isStreaming} images={images} generatingImages={generatingImages} />

      {/* Actions */}
      {!isStreaming && story.length > 50 && (
        <div className="mt-12 pt-8 border-t border-bark-100 flex flex-col sm:flex-row items-center justify-center gap-3">
          {!saved ? (
            <button onClick={handleSave} className="btn-primary px-8">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 2v10M4 7l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 14h14" strokeLinecap="round" />
              </svg>
              Save to Gallery
            </button>
          ) : (
            <div className="flex items-center gap-2 px-6 py-3 rounded-lg bg-sage-50 border border-sage-200 text-sage-700 font-sans font-medium text-sm">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l4.5 4.5L15 5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Saved to Gallery
            </div>
          )}

          <button onClick={() => navigate('/gallery')} className="btn-ghost">
            View Gallery
          </button>

          <button onClick={() => navigate('/candidates')} className="btn-ghost">
            Browse More Stories
          </button>
        </div>
      )}
    </div>
  );
}
