import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function AncestorInfoPage() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();

  const existing = state.ancestor || {};
  const [form, setForm] = useState({
    name:         existing.name || '',
    birthYear:    existing.birthYear || '',
    deathYear:    existing.deathYear || '',
    relationship: existing.relationship || '',
    fsUrl:        '',
  });
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Show extraction progress from uploaded documents
  const processingDocs = state.documents.filter(d =>
    ['uploading', 'processing', 'extracting'].includes(d.parseStatus)
  );

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleScrape() {
    if (!form.fsUrl) return;
    setScraping(true);
    setScrapeError(null);
    try {
      const res = await fetch('/api/ancestors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': state.sessionId,
        },
        body: JSON.stringify({ fsUrl: form.fsUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Scrape failed');
      const a = data.ancestor;
      setForm(f => ({
        ...f,
        name:      a.name      || f.name,
        birthYear: a.birthYear || f.birthYear,
        deathYear: a.deathYear || f.deathYear,
      }));
      if (data.scrapeError) setScrapeError(`Partial data: ${data.scrapeError}`);
      dispatch({ type: 'SET_ANCESTOR', ancestor: data.ancestor });
    } catch (err) {
      setScrapeError(err.message);
    } finally {
      setScraping(false);
    }
  }

  async function handleContinue() {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/ancestors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': state.sessionId,
        },
        body: JSON.stringify({
          name:         form.name,
          birthYear:    form.birthYear,
          deathYear:    form.deathYear,
          relationship: form.relationship,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      dispatch({ type: 'SET_ANCESTOR', ancestor: data.ancestor });

      // If candidates exist already, go straight to candidates page
      if (state.candidates.length > 0) {
        navigate('/candidates');
      } else {
        navigate('/candidates');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-bark-900 mb-2">
          About the Ancestor
        </h2>
        <p className="font-sans text-bark-500 text-sm">
          Add a little context — it helps us find better story moments.
        </p>
      </div>

      {/* Extraction in progress */}
      {processingDocs.length > 0 && (
        <div className="mb-6 px-4 py-3 bg-parchment-100 rounded-lg flex items-center gap-3 text-sm text-bark-600 font-sans">
          <div className="w-4 h-4 rounded-full border-2 border-parchment-300 border-t-parchment-600 animate-spin shrink-0" />
          Finding stories in your document… Fill in details while you wait.
        </div>
      )}

      {/* FamilySearch auto-fill */}
      <div className="mb-6 card p-5">
        <p className="font-sans text-sm font-medium text-bark-700 mb-1">
          Auto-fill from FamilySearch <span className="text-bark-400 font-normal">(optional)</span>
        </p>
        <p className="font-sans text-xs text-bark-400 mb-3">
          Paste a FamilySearch person URL to pre-fill the name and dates. Works best with public ancestor pages.
        </p>
        <div className="flex gap-2">
          <input
            type="url"
            value={form.fsUrl}
            onChange={e => { set('fsUrl', e.target.value); setScrapeError(null); }}
            placeholder="https://www.familysearch.org/tree/person/details/XXXX-XXX"
            className="flex-1 font-sans text-sm px-3 py-2 rounded-lg border border-bark-200 focus:outline-none focus:border-parchment-400 bg-white text-bark-800 placeholder:text-bark-300"
          />
          <button
            type="button"
            onClick={handleScrape}
            disabled={!form.fsUrl || scraping}
            className="btn-outline text-sm py-2"
          >
            {scraping ? (
              <div className="w-4 h-4 rounded-full border-2 border-bark-300 border-t-bark-600 animate-spin" />
            ) : 'Look up'}
          </button>
        </div>
        {scrapeError && (
          <div className="mt-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="font-sans text-xs text-amber-700">
              {scrapeError.includes('Could not parse') || scrapeError.includes('JavaScript')
                ? "FamilySearch pages are JavaScript-rendered and can't be auto-scraped. Please fill in the details manually."
                : scrapeError}
            </p>
          </div>
        )}
      </div>

      {/* Manual form */}
      <div className="space-y-4">
        <div>
          <label className="block font-sans text-sm font-medium text-bark-700 mb-1.5">
            Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder="e.g. Eliza Jane Crowther"
            className="w-full font-sans text-sm px-3 py-2.5 rounded-lg border border-bark-200 focus:outline-none focus:border-parchment-400 bg-white text-bark-800 placeholder:text-bark-300"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-sans text-sm font-medium text-bark-700 mb-1.5">
              Birth year
            </label>
            <input
              type="text"
              value={form.birthYear}
              onChange={e => set('birthYear', e.target.value)}
              placeholder="e.g. 1872"
              className="w-full font-sans text-sm px-3 py-2.5 rounded-lg border border-bark-200 focus:outline-none focus:border-parchment-400 bg-white text-bark-800 placeholder:text-bark-300"
            />
          </div>
          <div>
            <label className="block font-sans text-sm font-medium text-bark-700 mb-1.5">
              Death year
            </label>
            <input
              type="text"
              value={form.deathYear}
              onChange={e => set('deathYear', e.target.value)}
              placeholder="e.g. 1951"
              className="w-full font-sans text-sm px-3 py-2.5 rounded-lg border border-bark-200 focus:outline-none focus:border-parchment-400 bg-white text-bark-800 placeholder:text-bark-300"
            />
          </div>
        </div>

        <div>
          <label className="block font-sans text-sm font-medium text-bark-700 mb-1.5">
            Relationship to you <span className="text-bark-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={form.relationship}
            onChange={e => set('relationship', e.target.value)}
            placeholder="e.g. Great-great-grandmother"
            className="w-full font-sans text-sm px-3 py-2.5 rounded-lg border border-bark-200 focus:outline-none focus:border-parchment-400 bg-white text-bark-800 placeholder:text-bark-300"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex items-center justify-between">
        <button onClick={() => navigate('/')} className="btn-ghost text-sm">
          Back
        </button>
        <button
          onClick={handleContinue}
          disabled={!form.name.trim() || saving}
          className="btn-primary"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Saving…
            </>
          ) : 'Browse Stories'}
        </button>
      </div>
    </div>
  );
}
