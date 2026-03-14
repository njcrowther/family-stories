export default function GalleryCard({ story, onClick }) {
  const date = story.savedAt
    ? new Date(story.savedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  const snippet = story.content
    ? story.content.replace(/\n/g, ' ').slice(0, 120).trim() + '…'
    : '';

  const typeLabel = story.storyType === 'profile' ? 'Life Portrait' : 'Story Moment';
  const initial = story.ancestorName?.charAt(0) || story.title?.charAt(0) || '?';

  // First real image if available
  const coverImage = story.images?.find(i => i.url && !i.placeholder);

  return (
    <button onClick={onClick} className="w-full text-left card-interactive overflow-hidden">
      {/* Cover image */}
      {coverImage && (
        <div className="w-full h-32 overflow-hidden">
          <img src={coverImage.url} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-parchment-100 flex items-center justify-center">
            <span className="font-serif text-base text-parchment-700 font-semibold">
              {initial}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-sans text-xs text-bark-400 uppercase tracking-wider mb-0.5">
              {typeLabel}
            </p>
            <h3 className="font-serif text-base font-semibold text-bark-900 leading-snug truncate">
              {story.title || story.ancestorName}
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
      </div>
    </button>
  );
}
