export default function AncestorCard({ ancestor, onSelect, selected }) {
  const dates = ancestor.birthYear !== 'unknown' || ancestor.deathYear !== 'unknown'
    ? `${ancestor.birthYear === 'unknown' ? '?' : ancestor.birthYear} – ${ancestor.deathYear === 'unknown' ? 'present' : ancestor.deathYear}`
    : null;

  return (
    <button
      onClick={() => onSelect(ancestor)}
      className={`w-full text-left card-interactive p-6 transition-all duration-200 ${
        selected ? 'ring-2 ring-parchment-500 shadow-card-hover' : ''
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Avatar initial */}
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-parchment-100 flex items-center justify-center">
          <span className="font-serif text-xl text-parchment-700 font-semibold">
            {ancestor.name.charAt(0)}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-serif text-xl font-semibold text-bark-900 leading-tight">
            {ancestor.name}
          </h3>
          {dates && (
            <p className="font-sans text-sm text-bark-400 mt-1">{dates}</p>
          )}
          {ancestor.summary && (
            <p className="font-sans text-sm text-bark-600 mt-2 leading-relaxed line-clamp-2">
              {ancestor.summary}
            </p>
          )}
          {ancestor.pdfSource && ancestor.pdfSource !== 'demo' && (
            <p className="font-sans text-xs text-bark-300 mt-2">
              From: {ancestor.pdfSource}
            </p>
          )}
        </div>

        <div className="flex-shrink-0 text-bark-300">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M7 4l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </button>
  );
}
