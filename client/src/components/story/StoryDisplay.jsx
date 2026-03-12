import ImageSlot from './ImageSlot';

function insertImageSlots(text) {
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim());
  const result = [];

  paragraphs.forEach((para, i) => {
    result.push(
      <p key={`p-${i}`} className="font-serif text-story-base text-bark-800 leading-[1.9]">
        {para.trim()}
      </p>
    );

    // Insert image slot after paragraph 1 (index 1) and halfway through
    const midPoint = Math.floor(paragraphs.length / 2);
    if (i === 1 && paragraphs.length > 3) {
      result.push(<ImageSlot key="img-1" />);
    }
    if (i === midPoint && paragraphs.length > 5) {
      result.push(<ImageSlot key="img-2" />);
    }
  });

  return result;
}

export default function StoryDisplay({ story, isStreaming }) {
  if (!story) return null;

  return (
    <div className="space-y-6">
      {/* Image slot at top — always shown */}
      <ImageSlot caption="The world your ancestor lived in" />

      {insertImageSlots(story)}

      {/* Streaming cursor */}
      {isStreaming && (
        <span className="inline-block w-0.5 h-5 bg-parchment-500 animate-pulse ml-0.5 align-middle" />
      )}

      {/* Final image slot */}
      {!isStreaming && story.length > 100 && (
        <ImageSlot caption="A moment to remember" />
      )}
    </div>
  );
}
