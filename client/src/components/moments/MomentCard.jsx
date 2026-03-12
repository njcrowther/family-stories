export default function MomentCard({ moment, selected, onSelect }) {
  const typeLabel = moment.type === 'profile' ? 'Life Portrait' : 'Story Moment';
  const typeColor = moment.type === 'profile'
    ? 'bg-sage-100 text-sage-700'
    : 'bg-parchment-100 text-parchment-700';

  return (
    <button
      onClick={() => onSelect(moment)}
      className={`w-full text-left rounded-card p-5 border transition-all duration-200 ${
        selected
          ? 'bg-parchment-50 border-parchment-400 shadow-card-hover ring-1 ring-parchment-300'
          : 'bg-white border-bark-100 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 hover:border-bark-200'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <span className={`inline-block text-xs font-sans font-medium px-2 py-0.5 rounded-full mb-2 ${typeColor}`}>
            {typeLabel}
          </span>
          <h3 className="font-serif text-base sm:text-lg font-semibold text-bark-900 leading-snug mb-1.5">
            {moment.title}
          </h3>
          <p className="font-sans text-sm text-bark-500 leading-relaxed">
            {moment.description}
          </p>
          {moment.rawExcerpt && (
            <blockquote className="mt-3 pl-3 border-l-2 border-parchment-300 text-xs font-sans text-bark-400 italic leading-relaxed line-clamp-2">
              "{moment.rawExcerpt}"
            </blockquote>
          )}
        </div>

        <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 transition-all duration-200 flex items-center justify-center ${
          selected
            ? 'bg-parchment-500 border-parchment-500'
            : 'bg-white border-bark-200'
        }`}>
          {selected && (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2">
              <path d="M2.5 6l2.5 2.5 4.5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
    </button>
  );
}
