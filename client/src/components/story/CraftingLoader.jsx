import { useEffect, useState } from 'react';

const MESSAGES = [
  'Gathering the memories…',
  'Finding the right words…',
  'Weaving the story together…',
  'Making it come alive…',
  'Almost ready…',
];

export default function CraftingLoader({ ancestorName, subtitle, currentTitle }) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex(i => (i + 1) % MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
      {/* Animated quill icon */}
      <div className="relative w-24 h-24 mb-8">
        <div className="absolute inset-0 rounded-full bg-parchment-100 animate-pulse-slow" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-4xl animate-quill inline-block">✍️</span>
        </div>
      </div>

      {ancestorName && (
        <p className="font-sans text-sm text-bark-400 uppercase tracking-wider mb-3">
          {ancestorName}
        </p>
      )}

      <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-bark-900 mb-2">
        Crafting your story
      </h2>

      {currentTitle && (
        <p className="font-serif text-base text-parchment-600 italic mb-1">
          "{currentTitle}"
        </p>
      )}

      {subtitle && (
        <p className="font-sans text-xs text-bark-400 mb-4">{subtitle}</p>
      )}

      {/* Cycling message */}
      <p
        key={messageIndex}
        className="font-sans text-base text-bark-500 animate-fade-in mt-2"
      >
        {MESSAGES[messageIndex]}
      </p>

      {/* Progress dots */}
      <div className="flex gap-2 mt-8">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-parchment-300 animate-pulse"
            style={{ animationDelay: `${i * 0.3}s` }}
          />
        ))}
      </div>
    </div>
  );
}
