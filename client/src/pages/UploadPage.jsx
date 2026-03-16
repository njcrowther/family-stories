import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocumentUpload } from '../hooks/useDocumentUpload';
import { useApp } from '../context/AppContext';

const ACCEPT = '.pdf,.txt,.docx';

const STATUS_LABELS = {
  uploading:   { label: 'Uploading…',         color: 'text-parchment-500' },
  processing:  { label: 'Parsing document…',   color: 'text-parchment-500' },
  extracting:  { label: 'Finding stories…',    color: 'text-parchment-500' },
  complete:    { label: 'Ready',               color: 'text-sage-600' },
  failed:      { label: 'Failed',              color: 'text-red-500' },
};

export default function UploadPage() {
  const { upload, documents } = useDocumentUpload();
  const { state } = useApp();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  if (!state.sessionReady) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 rounded-full border-2 border-parchment-300 border-t-parchment-600 animate-spin" />
      </div>
    );
  }

  const anyProcessing = documents.some(d =>
    ['uploading', 'processing', 'extracting'].includes(d.parseStatus)
  );
  const anyComplete = documents.some(d => d.parseStatus === 'complete');
  const candidateCount = state.candidates.length;

  async function handleFiles(files) {
    setUploadError(null);
    const file = files[0];
    if (!file) return;
    try {
      await upload(file);
    } catch (err) {
      setUploadError(err.message);
    }
  }

  function onInputChange(e) {
    handleFiles(e.target.files);
    e.target.value = '';
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      {/* Hero */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-parchment-100 mb-6">
          <span className="text-3xl">📖</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-bark-900 leading-tight mb-4">
          Family Stories
        </h1>
        <p className="font-sans text-lg text-bark-500 max-w-md mx-auto leading-relaxed">
          Upload an ancestor's biography, autobiography, or journal — we'll find the stories worth telling children.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200
          ${dragging
            ? 'border-parchment-400 bg-parchment-100'
            : 'border-parchment-200 bg-parchment-50 hover:border-parchment-300 hover:bg-parchment-100'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={onInputChange}
        />
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-parchment-100 flex items-center justify-center text-2xl">
            📄
          </div>
          <div>
            <p className="font-sans font-medium text-bark-700">
              {dragging ? 'Drop it here' : 'Drop a document or click to browse'}
            </p>
            <p className="font-sans text-sm text-bark-400 mt-1">
              PDF, Word (.docx), or plain text — up to 20 MB
            </p>
          </div>
          <button
            type="button"
            onClick={e => { e.stopPropagation(); inputRef.current?.click(); }}
            className="btn-outline text-sm mt-1"
          >
            Browse files
          </button>
        </div>
      </div>

      {uploadError && (
        <p className="mt-3 font-sans text-sm text-red-500 text-center">{uploadError}</p>
      )}

      {/* Document list */}
      {documents.length > 0 && (
        <div className="mt-6 space-y-2">
          {documents.map(doc => {
            const info = STATUS_LABELS[doc.parseStatus] || STATUS_LABELS.uploading;
            const isSpinning = ['uploading', 'processing', 'extracting'].includes(doc.parseStatus);
            return (
              <div key={doc.id} className="flex items-center gap-3 px-4 py-3 bg-white rounded-lg border border-bark-100 shadow-card">
                <span className="text-xl shrink-0">📄</span>
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-sm font-medium text-bark-800 truncate">{doc.fileName}</p>
                  {doc.error && (
                    <p className="font-sans text-xs text-red-500 mt-0.5">{doc.error}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isSpinning && (
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-parchment-200 border-t-parchment-500 animate-spin" />
                  )}
                  <span className={`font-sans text-xs ${info.color}`}>{info.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Candidate count hint */}
      {candidateCount > 0 && (
        <div className="mt-4 px-4 py-3 bg-sage-50 border border-sage-200 rounded-lg flex items-center gap-3">
          <span className="text-xl">✨</span>
          <p className="font-sans text-sm text-sage-700">
            Found <strong>{candidateCount}</strong> story candidate{candidateCount !== 1 ? 's' : ''} — ready to browse
          </p>
        </div>
      )}

      {/* CTA */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          onClick={() => inputRef.current?.click()}
          className="btn-ghost text-sm"
          type="button"
        >
          + Add another document
        </button>
        <button
          onClick={() => navigate('/ancestor')}
          className="btn-primary"
          disabled={!anyComplete && documents.length === 0}
        >
          {anyProcessing ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Processing…
            </>
          ) : (
            <>Continue</>
          )}
        </button>
      </div>

      {/* Skip hint */}
      <p className="text-center font-sans text-xs text-bark-300 mt-4">
        You can add more documents later from your story library.
      </p>
    </div>
  );
}
