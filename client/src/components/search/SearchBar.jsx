export default function SearchBar({ value, onChange, onSubmit, loading, placeholder }) {
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit && onSubmit(value); }}
      className="relative w-full"
    >
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-bark-400 pointer-events-none">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="M13.5 13.5L17 17" strokeLinecap="round" />
          </svg>
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || 'Search by ancestor name…'}
          className="w-full pl-12 pr-12 py-4 rounded-xl border border-bark-200 bg-white font-sans text-bark-900 text-base placeholder:text-bark-300 focus:outline-none focus:ring-2 focus:ring-parchment-400 focus:border-parchment-400 shadow-card transition-all duration-150"
          autoFocus
        />
        {loading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="w-5 h-5 rounded-full border-2 border-parchment-300 border-t-bark-600 animate-spin" />
          </div>
        )}
      </div>
    </form>
  );
}
