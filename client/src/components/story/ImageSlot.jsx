export default function ImageSlot({ image, generating, caption }) {
  // Real image from DALL-E 3
  if (image?.url && !image.placeholder) {
    return (
      <div className="my-8 rounded-xl overflow-hidden shadow-story">
        <img
          src={image.url}
          alt={caption || 'Story illustration'}
          className="w-full object-cover"
        />
        {caption && (
          <p className="font-sans text-xs text-bark-400 italic text-center py-2 bg-parchment-50">
            {caption}
          </p>
        )}
      </div>
    );
  }

  // Generating state
  if (generating) {
    return (
      <div className="my-8 rounded-xl border-2 border-dashed border-parchment-200 bg-parchment-50 p-6 flex flex-col items-center justify-center gap-2 text-center">
        <div className="w-8 h-8 rounded-full border-2 border-parchment-200 border-t-parchment-500 animate-spin" />
        <p className="font-sans text-xs text-bark-400">Creating illustration…</p>
      </div>
    );
  }

  // Placeholder (OpenAI not configured)
  return (
    <div className="my-8 rounded-xl border-2 border-dashed border-parchment-200 bg-parchment-50 p-6 flex flex-col items-center justify-center gap-2 text-center">
      <div className="w-12 h-12 rounded-full bg-parchment-100 flex items-center justify-center text-2xl">
        🎨
      </div>
      <p className="font-sans text-xs text-bark-300 uppercase tracking-wider">
        Illustration coming soon
      </p>
      {caption && (
        <p className="font-sans text-xs text-bark-400 italic max-w-xs">
          {caption}
        </p>
      )}
    </div>
  );
}
