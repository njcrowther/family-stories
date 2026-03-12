export default function ImageSlot({ caption }) {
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
