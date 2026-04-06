const emojis = [
  { value: 1, emoji: '😴', label: 'Drained' },
  { value: 2, emoji: '😔', label: 'Low' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '😊', label: 'Good' },
  { value: 5, emoji: '🔥', label: 'Energised' },
]

export default function EnergySelector({ value, onChange }) {
  return (
    <div className="flex justify-between gap-2">
      {emojis.map(e => (
        <button
          key={e.value}
          onClick={() => onChange(e.value)}
          className={`flex flex-col items-center gap-1 flex-1 py-3 rounded-xl transition-all ${
            value === e.value
              ? 'bg-amber/20 ring-2 ring-amber scale-105'
              : 'bg-warm-white hover:bg-light-grey/50'
          }`}
        >
          <span className="text-2xl">{e.emoji}</span>
          <span className="text-[10px] text-warm-grey font-medium">{e.label}</span>
        </button>
      ))}
    </div>
  )
}
