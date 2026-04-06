const styles = {
  urgent: 'bg-rust/15 text-rust',
  important: 'bg-amber/20 text-amber-dark',
  sequence: 'bg-forest/15 text-forest',
  protect: 'bg-forest-light/15 text-forest-light',
}

const labels = {
  urgent: 'Urgent',
  important: 'Important',
  sequence: 'Sequence',
  protect: 'Protect',
}

export default function HorizonTag({ horizon }) {
  return (
    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${styles[horizon]}`}>
      {labels[horizon]}
    </span>
  )
}
