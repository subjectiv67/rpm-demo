const colors = {
  red: 'bg-rust',
  amber: 'bg-amber',
  green: 'bg-forest-light',
}

const labels = {
  red: 'Red',
  amber: 'Amber',
  green: 'Green',
}

const cycle = { red: 'amber', amber: 'green', green: 'red' }

export default function StatusLight({ status, onToggle, size = 'md' }) {
  const sizeClass = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'

  return (
    <button
      onClick={onToggle ? () => onToggle(cycle[status]) : undefined}
      className={`${sizeClass} rounded-full ${colors[status]} ${
        status === 'green' ? 'status-green' : ''
      } ${onToggle ? 'cursor-pointer active:scale-90' : ''} transition-transform`}
      title={labels[status]}
    />
  )
}
