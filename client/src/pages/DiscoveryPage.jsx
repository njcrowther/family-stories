import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import MomentCard from '../components/moments/MomentCard';
import StoryTypeSelector from '../components/moments/StoryTypeSelector';

export default function DiscoveryPage() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const ancestor = state.selectedAncestor;

  useEffect(() => {
    if (!ancestor) {
      navigate('/');
      return;
    }
    if (state.moments.length > 0) return; // already loaded

    setLoading(true);
    setError(null);

    fetch(`/api/moments/${ancestor.id}`)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(data => {
        dispatch({ type: 'SET_MOMENTS', moments: data.moments });
      })
      .catch(err => {
        setError("Couldn't load story ideas. Please try again.");
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, [ancestor?.id]);

  function handleGenerate() {
    if (!state.selectedMoment) return;
    dispatch({
      type: 'START_GENERATION',
      meta: {
        ancestorName: ancestor.name,
        momentTitle: state.selectedMoment.title,
        storyType: state.storyType,
      }
    });
    navigate('/generating');
  }

  if (!ancestor) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-full bg-parchment-100 flex items-center justify-center">
            <span className="font-serif text-sm text-parchment-700 font-semibold">
              {ancestor.name.charAt(0)}
            </span>
          </div>
          <span className="font-sans text-sm text-bark-400">{ancestor.name}</span>
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-bark-900 mt-2 mb-2">
          Discover their stories
        </h2>
        <p className="font-sans text-bark-500 text-sm">
          Here's what we found in the family records. Choose a moment to explore.
        </p>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-3 bg-bark-100 rounded w-1/4 mb-3" />
              <div className="h-5 bg-bark-100 rounded w-3/4 mb-2" />
              <div className="h-3 bg-bark-100 rounded w-full" />
              <div className="h-3 bg-bark-100 rounded w-5/6 mt-1" />
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600 font-sans mb-4">
          {error}
        </div>
      )}

      {/* Moments */}
      {!loading && state.moments.length > 0 && (
        <div className="space-y-3 mb-10">
          {state.moments.map(moment => (
            <MomentCard
              key={moment.id}
              moment={moment}
              selected={state.selectedMoment?.id === moment.id}
              onSelect={(m) => dispatch({ type: 'SELECT_MOMENT', moment: m })}
            />
          ))}
        </div>
      )}

      {/* Story type + CTA */}
      {!loading && state.moments.length > 0 && (
        <div className="border-t border-bark-100 pt-8 space-y-6">
          <div>
            <h3 className="font-sans font-medium text-bark-900 text-sm mb-1">
              What kind of story would you like?
            </h3>
            <p className="font-sans text-xs text-bark-400 mb-4">
              You can change this any time.
            </p>
            <StoryTypeSelector
              value={state.storyType}
              onChange={(t) => dispatch({ type: 'SET_STORY_TYPE', storyType: t })}
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={!state.selectedMoment}
            className="btn-primary w-full py-4 text-base"
          >
            {state.selectedMoment
              ? `Tell the story of "${state.selectedMoment.title}"`
              : 'Select a story moment above'
            }
          </button>
        </div>
      )}
    </div>
  );
}
