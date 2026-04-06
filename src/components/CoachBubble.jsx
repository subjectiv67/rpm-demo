export default function CoachBubble({ message, label = "Coach's Note" }) {
  if (!message) return null

  return (
    <div className="coach-bubble rounded-xl p-4 my-4">
      <p className="text-xs font-semibold text-amber-dark uppercase tracking-wide mb-2">
        {label}
      </p>
      <p className="text-charcoal text-sm leading-relaxed whitespace-pre-wrap">
        {message}
      </p>
    </div>
  )
}
