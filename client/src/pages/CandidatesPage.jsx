import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function CandidatesPage() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { candidates, selectedCandidateIds, ancestor, sessionId } = state;
  const pending = candidates.filter(c => c.status === 'pending' || c.status === 'generating');
  const generated = candidates.filter(c => c.status === 'generated');
  const dismissed = candidates.filter(c => c.status === 'dismissed');

  // Poll for new candidates if any docs are still processing
  const anyProcessing = state.documents.some(d =>
    ['uploading', 'processing', 'extracting'].includes(d.parseStatus)
  );

  useEffect(() => {
    refreshCandidates();
  }, []);

  useEffect(() => {
    if (!anyProcessing) return;
    const timer = setInterval(refreshCandidates, 3000);
    return () => clearInterval(timer);
  }, [anyProcessing]);

  async function refreshCandidates() {
    setRefreshing(true);
    try {
      const res = await fetch('/api/candidates', {
        headers: { 'X-Session-ID': sessionId },
      });
      const { candidates: fresh } = await res.json();
      dispatch({ type: 'SET_CANDIDATES', candidates: fresh });
    } catch {}
    setRefreshing(false);
  }

  function toggle(id) {
    dispatch({ type: 'TOGGLE_CANDIDATE', id });
  }

  function selectAll() {
    dispatch({ type: 'SET_SELECTED_CANDIDATES', ids: pending.map(c => c.id) });
  }

  function deselectAll() {
    dispatch({ type: 'SET_SELECTED_CANDIDATES', ids: [] });
  }

  function handleGenerate() {
    if (selectedCandidateIds.length === 0) return;
    navigate('/generating');
  }

  async function dismiss(id) {
    dispatch({ type: 'UPDATE_CANDIDATE', id, fields: { status: 'dismissed' } });
    await fetch(`/api/candidates/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Session-ID': sessionId },
      body: JSON.stringify({ status: 'dismissed' }),
    });
  }

  const selectedCount = selectedCandidateIds.length;
  const isExtracting = state.documents.some(d => d.parseStatus === 'extracting');

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 pb-32">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-bark-900">
            Story Candidates
          </h2>
          {refreshing && (
            <div className="w-4 h-4 rounded-full border-2 border-parchment-200 border-t-parchment-500 animate-spin" />
          )}
        </div>
        <p className="font-sans text-bark-500 text-sm">
          {ancestor?.name
            ? `Moments we found in ${ancestor.name}'s story`
            : "Moments worth turning into children's stories"}
          {isExtracting && ' · Finding more…'}
        </p>
      </div>

      {/* Extraction in progress */}
      {isExtracting && candidates.length === 0 && (
        <div className="py-16 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-parchment-100 mb-4 animate-pulse-slow">
            <span className="text-3xl">✍️</span>
          </div>
          <h3 className="font-serif text-xl text-bark-700 mb-2">Reading the document…</h3>
          <p className="font-sans text-sm text-bark-400 max-w-xs mx-auto">
            Claude is finding story moments. This usually takes 20–30 seconds.
          </p>
        </div>
      )}

      {/* Pending candidates */}
      {pending.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="font-sans text-xs text-bark-400 uppercase tracking-wider">
              {pending.length} moment{pending.length !== 1 ? 's' : ''} found
            </p>
            <div className="flex gap-3">
              <button onClick={selectAll} className="font-sans text-xs text-parchment-600 hover:text-parchment-700 transition-colors">
                Select all
              </button>
              {selectedCount > 0 && (
                <button onClick={deselectAll} className="font-sans text-xs text-bark-400 hover:text-bark-600 transition-colors">
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            {pending.map(candidate => {
              const isSelected = selectedCandidateIds.includes(candidate.id);
              return (
                <div
                  key={candidate.id}
                  onClick={() => toggle(candidate.id)}
                  className={`
                    relative rounded-xl border-2 p-5 cursor-pointer transition-all duration-150
                    ${isSelected
                      ? 'border-parchment-400 bg-parchment-50 shadow-card'
                      : 'border-bark-100 bg-white hover:border-parchment-200 hover:shadow-card'
                    }
                  `}
                >
                  {/* Selection indicator */}
                  <div className={`
                    absolute top-4 right-4 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                    ${isSelected ? 'border-parchment-500 bg-parchment-500' : 'border-bark-200'}
                  `}>
                    {isSelected && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none" stroke="white" strokeWidth="2">
                        <path d="M1 4l2.5 2.5L9 1" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>

                  {/* Type badge */}
                  <span className={`
                    inline-block font-sans text-xs px-2 py-0.5 rounded-full mb-3 uppercase tracking-wider
                    ${candidate.storyType === 'profile'
                      ? 'bg-sage-100 text-sage-700'
                      : 'bg-parchment-100 text-parchment-700'}
                  `}>
                    {candidate.storyType === 'profile' ? 'Life Portrait' : 'Story Moment'}
                  </span>

                  <h3 className="font-serif text-base font-semibold text-bark-900 leading-snug mb-2 pr-8">
                    {candidate.title}
                  </h3>
                  <p className="font-sans text-sm text-bark-500 leading-relaxed">
                    {candidate.summary}
                  </p>

                  {/* Dismiss */}
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); dismiss(candidate.id); }}
                    className="absolute bottom-3 right-4 font-sans text-xs text-bark-300 hover:text-bark-500 transition-colors"
                  >
                    Dismiss
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Already generated */}
      {generated.length > 0 && (
        <div className="mt-8">
          <p className="font-sans text-xs text-bark-400 uppercase tracking-wider mb-3">
            Already generated
          </p>
          <div className="space-y-2">
            {generated.map(c => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-3 bg-sage-50 border border-sage-200 rounded-lg">
                <span className="text-sage-500">✓</span>
                <span className="font-sans text-sm text-bark-700 flex-1">{c.title}</span>
                <button
                  onClick={() => navigate('/gallery')}
                  className="font-sans text-xs text-parchment-600 hover:text-parchment-700"
                >
                  View →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {candidates.length === 0 && !isExtracting && (
        <div className="py-16 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-parchment-100 mb-4">
            <span className="text-3xl">📄</span>
          </div>
          <h3 className="font-serif text-xl text-bark-700 mb-2">No candidates yet</h3>
          <p className="font-sans text-sm text-bark-400 mb-6 max-w-xs mx-auto">
            Upload a document first to find story moments.
          </p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Upload a Document
          </button>
        </div>
      )}

      {/* Floating action bar */}
      {selectedCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-parchment-50/95 backdrop-blur-sm border-t border-bark-100">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
            <p className="font-sans text-sm text-bark-600">
              <strong className="text-bark-900">{selectedCount}</strong> selected
            </p>
            <button onClick={handleGenerate} className="btn-primary">
              Generate {selectedCount === 1 ? 'Story' : `${selectedCount} Stories`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
