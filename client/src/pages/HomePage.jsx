import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useSearch } from '../hooks/useSearch';
import SearchBar from '../components/search/SearchBar';

export default function HomePage() {
  const { state, dispatch } = useApp();
  const [query, setQuery] = useState(state.searchQuery || '');
  const [serverStatus, setServerStatus] = useState(null);
  const { results, loading, indexing, error } = useSearch(query);
  const navigate = useNavigate();

  // Check server status on mount
  useEffect(() => {
    fetch('/api/status')
      .then(r => r.json())
      .then(setServerStatus)
      .catch(() => setServerStatus({ error: true }));
  }, []);

  // Update context query and results
  useEffect(() => {
    dispatch({ type: 'SET_SEARCH_QUERY', query });
    dispatch({ type: 'SET_SEARCH_RESULTS', results });
  }, [query, results]);

  function handleSelect(ancestor) {
    dispatch({ type: 'SELECT_ANCESTOR', ancestor });
    navigate('/select');
  }

  const showResults = query.length >= 2 && !loading && results.length > 0;
  const showEmpty = query.length >= 2 && !loading && !indexing && results.length === 0;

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
          Discover the real stories behind your family tree — brought to life for the children in your family.
        </p>
      </div>

      {/* Server not indexed yet */}
      {serverStatus && !serverStatus.indexed && !serverStatus.error && (
        <div className="mb-6 px-4 py-3 bg-parchment-100 rounded-lg flex items-center gap-3 text-sm text-bark-600 font-sans">
          <div className="w-4 h-4 rounded-full border-2 border-parchment-400 border-t-bark-500 animate-spin flex-shrink-0" />
          Reading your family memories… This only takes a moment.
        </div>
      )}

      {/* Server error */}
      {serverStatus?.error && (
        <div className="mb-6 px-4 py-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600 font-sans">
          Can't reach the server. Make sure it's running on port 3001.
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <SearchBar
          value={query}
          onChange={setQuery}
          loading={loading}
        />

        {/* Inline results dropdown */}
        {showResults && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-bark-100 rounded-xl shadow-story z-20 overflow-hidden">
            {results.map(ancestor => (
              <button
                key={ancestor.id}
                onClick={() => handleSelect(ancestor)}
                className="w-full text-left px-5 py-4 hover:bg-parchment-50 transition-colors border-b border-bark-50 last:border-0 group"
              >
                <div className="font-serif text-base font-semibold text-bark-900 group-hover:text-parchment-700">
                  {ancestor.name}
                </div>
                <div className="font-sans text-sm text-bark-400 mt-0.5">
                  {ancestor.birthYear !== 'unknown' || ancestor.deathYear !== 'unknown'
                    ? `${ancestor.birthYear === 'unknown' ? '?' : ancestor.birthYear} – ${ancestor.deathYear === 'unknown' ? '?' : ancestor.deathYear}`
                    : 'Dates unknown'
                  }
                  {ancestor.summary && (
                    <span className="ml-2 text-bark-500">· {ancestor.summary}</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {showEmpty && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-bark-100 rounded-xl shadow-story z-20 px-5 py-4">
            <p className="font-sans text-sm text-bark-400">
              No ancestors found for "{query}". Try a different name or spelling.
            </p>
          </div>
        )}

        {indexing && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-bark-100 rounded-xl shadow-story z-20 px-5 py-4">
            <p className="font-sans text-sm text-bark-400">
              Still reading your family memories… Try again in a moment.
            </p>
          </div>
        )}

        {error && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-red-100 rounded-xl shadow-story z-20 px-5 py-4">
            <p className="font-sans text-sm text-red-500">{error}</p>
          </div>
        )}
      </div>

      {/* Hint */}
      {!query && (
        <p className="text-center font-sans text-sm text-bark-300 mt-4">
          Try searching for an ancestor's name — like "Eliza" or "William"
        </p>
      )}

      {/* Demo hint when server has demo data */}
      {serverStatus?.indexed && serverStatus?.ancestorCount > 0 && !query && (
        <div className="mt-8 text-center">
          <p className="font-sans text-xs text-bark-300 uppercase tracking-wider mb-3">
            {serverStatus.pdfCount === 0 ? 'Demo ancestors loaded' : `${serverStatus.ancestorCount} ancestors indexed from ${serverStatus.pdfCount} document${serverStatus.pdfCount !== 1 ? 's' : ''}`}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {['Eliza', 'Heber', 'Mary'].map(name => (
              <button
                key={name}
                onClick={() => setQuery(name)}
                className="font-sans text-sm px-3 py-1.5 rounded-full bg-parchment-100 text-bark-600 hover:bg-parchment-200 transition-colors"
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
