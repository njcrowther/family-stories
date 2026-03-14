import { useApp } from '../context/AppContext';

export function useDocumentUpload() {
  const { state, dispatch } = useApp();

  async function upload(file) {
    const tempId = `uploading-${Date.now()}`;
    dispatch({
      type: 'ADD_DOCUMENT',
      document: { id: tempId, fileName: file.name, parseStatus: 'uploading' },
    });

    const form = new FormData();
    form.append('document', file);

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'X-Session-ID': state.sessionId },
        body: form,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Upload failed' }));
        dispatch({ type: 'UPDATE_DOCUMENT', id: tempId, fields: { parseStatus: 'failed', error: err.error } });
        throw new Error(err.error || 'Upload failed');
      }

      const { document } = await res.json();
      // Replace temp record with real one from server
      dispatch({ type: 'UPDATE_DOCUMENT', id: tempId, fields: { ...document, id: tempId, realId: document.id } });

      // Poll for extraction completion
      pollDocumentStatus(state.sessionId, document.id, tempId, dispatch);

      return document;
    } catch (err) {
      dispatch({ type: 'UPDATE_DOCUMENT', id: tempId, fields: { parseStatus: 'failed', error: err.message } });
      throw err;
    }
  }

  return { upload, documents: state.documents };
}

function pollDocumentStatus(sessionId, docId, localId, dispatch) {
  const INTERVAL = 2000;
  const MAX_POLLS = 30; // 60 seconds max
  let count = 0;

  const timer = setInterval(async () => {
    count++;
    if (count > MAX_POLLS) {
      clearInterval(timer);
      dispatch({ type: 'UPDATE_DOCUMENT', id: localId, fields: { parseStatus: 'failed', error: 'Timed out waiting for extraction' } });
      return;
    }

    try {
      const res = await fetch('/api/documents', {
        headers: { 'X-Session-ID': sessionId },
      });
      const { documents } = await res.json();
      const doc = documents.find(d => d.id === docId);
      if (!doc) return;

      dispatch({ type: 'UPDATE_DOCUMENT', id: localId, fields: { parseStatus: doc.parseStatus, error: doc.error } });

      if (doc.parseStatus === 'complete' || doc.parseStatus === 'failed') {
        clearInterval(timer);

        if (doc.parseStatus === 'complete') {
          // Refresh candidates
          const cRes = await fetch('/api/candidates', {
            headers: { 'X-Session-ID': sessionId },
          });
          const { candidates } = await cRes.json();
          dispatch({ type: 'SET_CANDIDATES', candidates });
        }
      }
    } catch {
      // silently retry
    }
  }, INTERVAL);
}
