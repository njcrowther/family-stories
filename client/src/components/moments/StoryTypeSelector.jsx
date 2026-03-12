const TYPES = [
  {
    id: 'event',
    label: 'A Story Moment',
    description: 'One vivid scene — an adventure, a lesson, a memory',
    icon: '✨',
  },
  {
    id: 'profile',
    label: 'A Life Portrait',
    description: 'Who they really were — their character, spirit, and legacy',
    icon: '🌿',
  },
];

export default function StoryTypeSelector({ value, onChange }) {
  return (
    <div className="space-y-3">
      {TYPES.map(type => (
        <button
          key={type.id}
          onClick={() => onChange(type.id)}
          className={`w-full text-left rounded-card px-5 py-4 border transition-all duration-200 flex items-center gap-4 ${
            value === type.id
              ? 'bg-parchment-50 border-parchment-400 ring-1 ring-parchment-300 shadow-card-hover'
              : 'bg-white border-bark-100 shadow-card hover:shadow-card-hover hover:border-bark-200'
          }`}
        >
          <span className="text-2xl">{type.icon}</span>
          <div className="flex-1">
            <div className="font-sans font-medium text-bark-900 text-sm">{type.label}</div>
            <div className="font-sans text-xs text-bark-400 mt-0.5">{type.description}</div>
          </div>
          <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 transition-all duration-200 flex items-center justify-center ${
            value === type.id
              ? 'bg-parchment-500 border-parchment-500'
              : 'bg-white border-bark-200'
          }`}>
            {value === type.id && (
              <div className="w-2 h-2 rounded-full bg-white" />
            )}
          </div>
        </button>
      ))}
    </div>
  );
}
