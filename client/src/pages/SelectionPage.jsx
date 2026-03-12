import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import AncestorCard from '../components/ancestor/AncestorCard';
import SearchBar from '../components/search/SearchBar';
import { useSearch } from '../hooks/useSearch';
import { useState } from 'react';

export default function SelectionPage() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState(state.searchQuery || '');
  const { results: searchResults, loading } = useSearch(query);

  // Show search results if actively searching, otherwise show stored results
  const displayResults = query !== state.searchQuery ? searchResults : state.searchResults;

  function handleSelect(ancestor) {
    dispatch({ type: 'SELECT_ANCESTOR', ancestor });
    navigate('/discover');
  }

  if (!state.searchResults.length && !state.searchQuery) {
    navigate('/');
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-bark-900 mb-2">
          Who did you find?
        </h2>
        <p className="font-sans text-bark-500">
          Select the ancestor you'd like to create a story about.
        </p>
      </div>

      {/* Refine search */}
      <div className="mb-6">
        <SearchBar
          value={query}
          onChange={(q) => {
            setQuery(q);
            dispatch({ type: 'SET_SEARCH_QUERY', query: q });
          }}
          loading={loading}
          placeholder="Refine your search…"
        />
      </div>

      {/* Results */}
      <div className="flex flex-col gap-3">
        {displayResults.map(ancestor => (
          <AncestorCard
            key={ancestor.id}
            ancestor={ancestor}
            onSelect={handleSelect}
            selected={state.selectedAncestor?.id === ancestor.id}
          />
        ))}
      </div>

      {displayResults.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="font-sans text-bark-400">No results found. Try a different name.</p>
        </div>
      )}
    </div>
  );
}
