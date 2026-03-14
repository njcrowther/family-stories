import ImageSlot from './ImageSlot';

function insertImageSlots(text, images, generatingImages) {
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim());
  const result = [];

  const img = (position) => {
    const imageData = images?.find(i => i.position === position);
    return (
      <ImageSlot
        key={`img-${position}`}
        image={imageData}
        generating={generatingImages}
      />
    );
  };

  paragraphs.forEach((para, i) => {
    result.push(
      <p key={`p-${i}`} className="font-serif text-story-base text-bark-800 leading-[1.9]">
        {para.trim()}
      </p>
    );

    const midPoint = Math.floor(paragraphs.length / 2);
    if (i === 1 && paragraphs.length > 3) result.push(img(1));
    if (i === midPoint && paragraphs.length > 5) result.push(img(2));
  });

  return result;
}

export default function StoryDisplay({ story, isStreaming, images = [], generatingImages = false }) {
  if (!story) return null;

  const img = (position, caption) => {
    const imageData = images?.find(i => i.position === position);
    return <ImageSlot key={`img-top-${position}`} image={imageData} generating={generatingImages} caption={caption} />;
  };

  return (
    <div className="space-y-6">
      {/* Top image */}
      {img(1, 'The world your ancestor lived in')}

      {insertImageSlots(story, images, generatingImages)}

      {/* Streaming cursor */}
      {isStreaming && (
        <span className="inline-block w-0.5 h-5 bg-parchment-500 animate-pulse ml-0.5 align-middle" />
      )}

      {/* Final image */}
      {!isStreaming && story.length > 100 && img(3, 'A moment to remember')}
    </div>
  );
}
