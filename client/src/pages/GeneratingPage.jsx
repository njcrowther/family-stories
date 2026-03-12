import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useStoryStream } from '../hooks/useStoryStream';
import CraftingLoader from '../components/story/CraftingLoader';

const MIN_DISPLAY_MS = 1800;

export default function GeneratingPage() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const { startStream, abort } = useStoryStream();
  const startedRef = useRef(false);
  const startTimeRef = useRef(Date.now());

  const ancestor = state.selectedAncestor;
  const moment = state.selectedMoment;

  useEffect(() => {
    if (!ancestor || !moment) {
      navigate('/');
      return;
    }

    if (startedRef.current) return;
    startedRef.current = true;
    startTimeRef.current = Date.now();

    startStream(
      { ancestorId: ancestor.id, momentId: moment.id, storyType: state.storyType },
      (delta) => {
        dispatch({ type: 'APPEND_STORY_DELTA', delta });
      },
      () => {
        dispatch({ type: 'GENERATION_COMPLETE' });
        const elapsed = Date.now() - startTimeRef.current;
        const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
        setTimeout(() => navigate('/story'), remaining);
      },
      (err) => {
        console.error('Generation error:', err);
        dispatch({ type: 'GENERATION_COMPLETE' });
        navigate('/story'); // show whatever was streamed, or error on story page
      }
    );

    return () => abort();
  }, []);

  if (!ancestor || !moment) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <CraftingLoader ancestorName={ancestor?.name} />
    </div>
  );
}
