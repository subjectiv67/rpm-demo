import { useState, useRef } from 'react'
import { Clock, Plus, X, Calendar as CalIcon, Download } from 'lucide-react'

const HOURS = Array.from({ length: 16 }, (_, i) => i + 6) // 6am to 9pm
const HOUR_HEIGHT = 60 // px per hour

const TIME_OPTIONS = []
for (let h = 6; h <= 21; h++) {
  for (let m = 0; m < 60; m += 15) {
    const label = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    TIME_OPTIONS.push({ value: h * 60 + m, label })
  }
}

function minutesToLabel(mins) {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function blockToICSEvent(block, dateStr) {
  const date = new Date(dateStr + 'T00:00:00')
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  const startH = String(Math.floor(block.startMin / 60)).padStart(2, '0')
  const startM = String(block.startMin % 60).padStart(2, '0')
  const endH = String(Math.floor(block.endMin / 60)).padStart(2, '0')
  const endM = String(block.endMin % 60).padStart(2, '0')

  return `BEGIN:VEVENT
DTSTART:${year}${month}${day}T${startH}${startM}00
DTEND:${year}${month}${day}T${endH}${endM}00
SUMMARY:${block.title}
DESCRIPTION:RPM Must-Do Action${block.category ? ' — ' + block.category : ''}
STATUS:CONFIRMED
UID:rpm-${block.id}-${dateStr}@rpmlife
END:VEVENT`
}

function downloadICS(content, filename) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function exportSingleBlock(block, dateStr) {
  const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//RPM Life//EN
${blockToICSEvent(block, dateStr)}
END:VCALENDAR`
  downloadICS(ics, `rpm-${block.title.slice(0, 20).replace(/\s+/g, '-')}.ics`)
}

function exportAllBlocks(blocks, dateStr) {
  if (!blocks.length) return
  const events = blocks.map(b => blockToICSEvent(b, dateStr)).join('\n')
  const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//RPM Life//EN
${events}
END:VCALENDAR`
  downloadICS(ics, `rpm-day-plan-${dateStr}.ics`)
}

const BLOCK_COLORS = [
  { bg: 'bg-amber/20', border: 'border-amber', text: 'text-amber-dark' },
  { bg: 'bg-forest/15', border: 'border-forest', text: 'text-forest' },
  { bg: 'bg-rust/15', border: 'border-rust', text: 'text-rust' },
  { bg: 'bg-[#6366f1]/15', border: 'border-[#6366f1]', text: 'text-[#6366f1]' },
  { bg: 'bg-[#ec4899]/15', border: 'border-[#ec4899]', text: 'text-[#ec4899]' },
]

export default function DayPlanner({ actions, onBlocksChange, blocks, dateStr }) {
  const [showAdd, setShowAdd] = useState(false)
  const [newBlock, setNewBlock] = useState({
    title: '',
    startMin: 9 * 60,
    endMin: 10 * 60,
    category: '',
  })
  const timelineRef = useRef(null)

  function addBlock() {
    if (!newBlock.title.trim()) return
    const block = {
      ...newBlock,
      id: `block-${Date.now()}`,
    }
    onBlocksChange([...blocks, block])
    setShowAdd(false)
    setNewBlock({ title: '', startMin: 9 * 60, endMin: 10 * 60, category: '' })
  }

  function removeBlock(id) {
    onBlocksChange(blocks.filter(b => b.id !== id))
  }

  function addActionAsBlock(action, index) {
    const startMin = (8 + index * 2) * 60
    const block = {
      id: `action-${Date.now()}-${index}`,
      title: action,
      startMin,
      endMin: startMin + 60,
      category: 'Must-Do',
    }
    onBlocksChange([...blocks, block])
  }

  // Current time indicator
  const now = new Date()
  const currentMin = now.getHours() * 60 + now.getMinutes()
  const showNowLine = currentMin >= 6 * 60 && currentMin <= 21 * 60

  return (
    <div className="bg-warm-white rounded-2xl border border-light-grey overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-light-grey/50">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-amber" />
          <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest">Day Planner</p>
        </div>
        <div className="flex items-center gap-3">
          {blocks.length > 0 && (
            <button
              onClick={() => exportAllBlocks(blocks, dateStr)}
              className="flex items-center gap-1 text-forest text-xs font-medium hover:text-forest-light"
              title="Add all to calendar"
            >
              <Download size={13} /> Export All
            </button>
          )}
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1 text-amber-dark text-xs font-medium hover:text-amber"
          >
            <Plus size={14} /> Add Block
          </button>
        </div>
      </div>

      {/* Quick-add actions */}
      {actions?.length > 0 && (
        <div className="px-4 py-2 border-b border-light-grey/50 bg-cream/50">
          <p className="text-warm-grey text-[10px] mb-1.5">Quick-add must-do actions:</p>
          <div className="flex flex-wrap gap-1.5">
            {actions.map((action, i) => {
              if (!action) return null
              const alreadyAdded = blocks.some(b => b.title === action)
              return (
                <button
                  key={i}
                  onClick={() => !alreadyAdded && addActionAsBlock(action, i)}
                  disabled={alreadyAdded}
                  className={`text-[11px] px-2 py-1 rounded-lg transition-colors ${
                    alreadyAdded
                      ? 'bg-forest/10 text-forest-light line-through'
                      : 'bg-amber/10 text-amber-dark hover:bg-amber/20'
                  }`}
                >
                  {alreadyAdded ? '✓ ' : '+ '}{action.length > 30 ? action.slice(0, 30) + '...' : action}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Add block form */}
      {showAdd && (
        <div className="p-4 border-b border-light-grey/50 bg-cream/30">
          <div className="flex items-center justify-between mb-3">
            <p className="text-charcoal text-sm font-medium">New Time Block</p>
            <button onClick={() => setShowAdd(false)} className="text-warm-grey">
              <X size={16} />
            </button>
          </div>
          <input
            value={newBlock.title}
            onChange={e => setNewBlock(prev => ({ ...prev, title: e.target.value }))}
            placeholder="What are you doing?"
            className="w-full bg-warm-white rounded-lg px-3 py-2 text-sm border border-light-grey mb-2"
            autoFocus
          />
          <div className="flex gap-2 mb-2">
            <div className="flex-1">
              <label className="text-[10px] text-warm-grey mb-0.5 block">Start</label>
              <select
                value={newBlock.startMin}
                onChange={e => setNewBlock(prev => ({ ...prev, startMin: +e.target.value }))}
                className="w-full bg-warm-white rounded-lg px-2 py-1.5 text-sm border border-light-grey"
              >
                {TIME_OPTIONS.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="text-[10px] text-warm-grey mb-0.5 block">End</label>
              <select
                value={newBlock.endMin}
                onChange={e => setNewBlock(prev => ({ ...prev, endMin: +e.target.value }))}
                className="w-full bg-warm-white rounded-lg px-2 py-1.5 text-sm border border-light-grey"
              >
                {TIME_OPTIONS.filter(t => t.value > newBlock.startMin).map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>
          <input
            value={newBlock.category}
            onChange={e => setNewBlock(prev => ({ ...prev, category: e.target.value }))}
            placeholder="Category (optional)"
            className="w-full bg-warm-white rounded-lg px-3 py-2 text-sm border border-light-grey mb-3"
          />
          <button
            onClick={addBlock}
            className="w-full bg-charcoal text-warm-white text-sm font-medium rounded-lg py-2"
          >
            Add to Day
          </button>
        </div>
      )}

      {/* Timeline */}
      <div className="relative overflow-y-auto max-h-[400px]" ref={timelineRef}>
        <div className="relative" style={{ height: HOURS.length * HOUR_HEIGHT }}>
          {/* Hour grid lines */}
          {HOURS.map((hour, i) => (
            <div
              key={hour}
              className="absolute left-0 right-0 border-t border-light-grey/40"
              style={{ top: i * HOUR_HEIGHT }}
            >
              <span className="absolute left-2 -top-2.5 text-[10px] text-warm-grey font-medium">
                {hour < 10 ? `0${hour}` : hour}:00
              </span>
            </div>
          ))}

          {/* Current time line */}
          {showNowLine && (
            <div
              className="absolute left-10 right-2 border-t-2 border-rust z-20"
              style={{ top: ((currentMin - 6 * 60) / 60) * HOUR_HEIGHT }}
            >
              <div className="absolute -left-1.5 -top-1.5 w-3 h-3 rounded-full bg-rust" />
            </div>
          )}

          {/* Time blocks */}
          {blocks.map((block, i) => {
            const top = ((block.startMin - 6 * 60) / 60) * HOUR_HEIGHT
            const height = ((block.endMin - block.startMin) / 60) * HOUR_HEIGHT
            const color = BLOCK_COLORS[i % BLOCK_COLORS.length]

            return (
              <div
                key={block.id}
                className={`absolute left-12 right-2 rounded-lg ${color.bg} border-l-3 ${color.border} px-2.5 py-1.5 z-10 overflow-hidden`}
                style={{ top, height: Math.max(height, 28) }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-medium ${color.text} truncate`}>{block.title}</p>
                    <p className="text-[10px] text-warm-grey">
                      {minutesToLabel(block.startMin)} – {minutesToLabel(block.endMin)}
                      {block.category ? ` · ${block.category}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 mt-0.5">
                    <button
                      onClick={() => exportSingleBlock(block, dateStr)}
                      className="p-1 text-warm-grey hover:text-amber-dark rounded"
                      title="Add to Calendar"
                    >
                      <CalIcon size={14} />
                    </button>
                    <button
                      onClick={() => removeBlock(block.id)}
                      className="p-1 text-warm-grey hover:text-rust rounded"
                      title="Remove"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Empty state */}
      {blocks.length === 0 && (
        <div className="px-4 py-6 text-center">
          <p className="text-warm-grey text-sm">No time blocks yet</p>
          <p className="text-warm-grey/60 text-xs mt-1">Add your must-do actions or create custom blocks</p>
        </div>
      )}
    </div>
  )
}
