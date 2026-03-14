import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useStoryStream } from '../hooks/useStoryStream';
import { useGallery } from '../hooks/useGallery';
import CraftingLoader from '../components/story/CraftingLoader';

const MIN_DISPLAY_MS = 1500;

export default function GeneratingPage() {
  const { state, dispatch } = useApp();
  const { saveStory } = useGallery();
  const navigate = useNavigate();
  const { startStream, abort } = useStoryStream();

  const queueRef = useRef(null);       // candidateIds to process
  const startTimeRef = useRef(Date.now());

  const [currentTitle, setCurrentTitle] = useState('');
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const { selectedCandidateIds, candidates, ancestor } = state;

  useEffect(() => {
    const ids = selectedCandidateIds.filter(id => {
      const c = candidates.find(c => c.id === id);
      return c && c.status === 'pending';
    });

    if (ids.length === 0) {
      navigate('/candidates');
      return;
    }

    queueRef.current = ids;
    setProgress({ done: 0, total: ids.length });
    startTimeRef.current = Date.now();

    generateNext(ids, 0);

    return () => abort();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function generateNext(queue, index) {
    if (index >= queue.length) {
      // All done — navigate
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
      setTimeout(() => navigate('/gallery'), remaining);
      return;
    }

    const candidateId = queue[index];
    const candidate = candidates.find(c => c.id === candidateId);
    if (candidate) setCurrentTitle(candidate.title);

    dispatch({
      type: 'START_STREAM',
      meta: {
        title: candidate?.title || '',
        storyType: candidate?.storyType || 'event',
        ancestorName: ancestor?.name || '',
      },
    });

    startStream(
      { candidateId },
      (delta) => {
        dispatch({ type: 'APPEND_STORY_DELTA', delta });
      },
      ({ storyId, story }) => {
        dispatch({ type: 'STREAM_COMPLETE' });
        dispatch({ type: 'UPDATE_CANDIDATE', id: candidateId, fields: { status: 'generated', storyId } });

        if (story) {
          saveStory(story);
        }

        setProgress(p => ({ ...p, done: index + 1 }));
        generateNext(queue, index + 1);
      },
      (err) => {
        console.error('Generation error:', err);
        dispatch({ type: 'STREAM_COMPLETE' });
        setProgress(p => ({ ...p, done: index + 1 }));
        generateNext(queue, index + 1);
      }
    );
  }

  const { total } = progress;

  return (
    <div className="max-w-2xl mx-auto">
      <CraftingLoader
        ancestorName={ancestor?.name}
        subtitle={total > 1 ? `Story ${Math.min(progress.done + 1, total)} of ${total}` : null}
        currentTitle={currentTitle}
      />
    </div>
  );
}
