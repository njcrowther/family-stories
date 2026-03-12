export default function GalleryCard({ story, onClick }) {
  const date = new Date(story.savedAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  const snippet = story.body
    ? story.body.replace(/\n/g, ' ').slice(0, 120).trim() + '…'
    : '';

  const typeLabel = story.storyType === 'profile' ? 'Life Portrait' : 'Story Moment';

  return (
    <button
      onClick={onClick}
      className="w-full text-left card-interactive p-5"
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-parchment-100 flex items-center justify-center">
          <span className="font-serif text-base text-parchment-700 font-semibold">
            {story.ancestorName?.charAt(0) || '?'}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-sans text-xs text-bark-400 uppercase tracking-wider mb-0.5">
            {typeLabel}
          </p>
          <h3 className="font-serif text-base font-semibold text-bark-900 leading-snug truncate">
            {story.momentTitle || story.ancestorName}
          </h3>
        </div>
      </div>

      {/* Snippet */}
      {snippet && (
        <p className="font-sans text-sm text-bark-500 leading-relaxed line-clamp-2 mb-3">
          {snippet}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="font-sans text-xs text-bark-400">{story.ancestorName}</span>
        <span className="font-sans text-xs text-bark-300">{date}</span>
      </div>
    </button>
  );
}
