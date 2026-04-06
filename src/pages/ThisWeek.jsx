import { useState, useEffect } from 'react'
import { useApp } from '../lib/store'
import { Pencil, Save, X } from 'lucide-react'

function getWeekRange() {
  const now = new Date()
  const day = now.getDay()
  const monday = new Date(now)
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1))
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  const fmt = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return `${fmt(monday)} – ${fmt(sunday)}`
}

export default function ThisWeek() {
  const { config, updateConfig, checkinHistory } = useApp()
  const [editMode, setEditMode] = useState(false)
  const [priorities, setPriorities] = useState([])
  const [ninetyDay, setNinetyDay] = useState([])
  const [notes, setNotes] = useState('')

  useEffect(() => {
    try {
      setPriorities(JSON.parse(config.weekly_priorities || '[]'))
      setNinetyDay(JSON.parse(config.ninety_day_focus || '[]'))
    } catch {
      setPriorities([])
      setNinetyDay([])
    }
    setNotes(config.weekly_notes || '')
  }, [config])

  function save() {
    updateConfig('weekly_priorities', JSON.stringify(priorities))
    updateConfig('ninety_day_focus', JSON.stringify(ninetyDay))
    updateConfig('weekly_notes', notes)
    setEditMode(false)
  }

  // Weekly stats
  const thisWeekCheckins = checkinHistory.filter(c => {
    const d = new Date(c.date + 'T00:00:00')
    const now = new Date()
    const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24))
    return diffDays < 7
  })
  const morningCount = thisWeekCheckins.filter(c => c.result_focus).length
  const eveningCount = thisWeekCheckins.filter(c => c.evening_completed).length
  const totalActions = thisWeekCheckins.reduce((sum, c) => {
    return sum + (c.action1_done ? 1 : 0) + (c.action2_done ? 1 : 0) + (c.action3_done ? 1 : 0)
  }, 0)
  const totalPossible = thisWeekCheckins.filter(c => c.action1).length * 3

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">This Week</h1>
          <p className="text-warm-grey text-xs">{getWeekRange()}</p>
        </div>
        {editMode ? (
          <div className="flex gap-2">
            <button onClick={() => setEditMode(false)} className="p-2 rounded-lg bg-light-grey/50 text-warm-grey">
              <X size={18} />
            </button>
            <button onClick={save} className="p-2 rounded-lg bg-forest text-white">
              <Save size={18} />
            </button>
          </div>
        ) : (
          <button onClick={() => setEditMode(true)} className="p-2 rounded-lg bg-light-grey/50 text-warm-grey hover:text-charcoal">
            <Pencil size={18} />
          </button>
        )}
      </div>

      {/* Weekly Stats */}
      <div className="grid grid-cols-3 gap-2 mb-6">
        <div className="bg-warm-white rounded-xl p-3 text-center border border-light-grey">
          <p className="font-heading text-2xl font-bold text-charcoal">{morningCount}</p>
          <p className="text-warm-grey text-[10px]">Check-ins</p>
        </div>
        <div className="bg-warm-white rounded-xl p-3 text-center border border-light-grey">
          <p className="font-heading text-2xl font-bold text-charcoal">{eveningCount}</p>
          <p className="text-warm-grey text-[10px]">Reviews</p>
        </div>
        <div className="bg-warm-white rounded-xl p-3 text-center border border-light-grey">
          <p className="font-heading text-2xl font-bold text-charcoal">
            {totalPossible > 0 ? Math.round((totalActions / totalPossible) * 100) : 0}%
          </p>
          <p className="text-warm-grey text-[10px]">Actions Done</p>
        </div>
      </div>

      {/* Weekly Priorities */}
      <div className="bg-warm-white rounded-2xl p-4 mb-4 border border-light-grey">
        <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-3">Weekly Priorities</p>
        <div className="space-y-2">
          {priorities.map((p, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-amber font-bold text-sm mt-0.5">{i + 1}.</span>
              {editMode ? (
                <input
                  value={p}
                  onChange={e => {
                    const updated = [...priorities]
                    updated[i] = e.target.value
                    setPriorities(updated)
                  }}
                  className="flex-1 bg-cream rounded px-2 py-1 text-sm border border-light-grey"
                />
              ) : (
                <p className="text-charcoal text-sm">{p}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 90 Day Focus */}
      <div className="bg-warm-white rounded-2xl p-4 mb-4 border border-light-grey">
        <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-3">90 Day Focus</p>
        <div className="space-y-2">
          {ninetyDay.map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-forest text-sm mt-0.5">▸</span>
              {editMode ? (
                <input
                  value={item}
                  onChange={e => {
                    const updated = [...ninetyDay]
                    updated[i] = e.target.value
                    setNinetyDay(updated)
                  }}
                  className="flex-1 bg-cream rounded px-2 py-1 text-sm border border-light-grey"
                />
              ) : (
                <p className="text-charcoal text-sm">{item}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Notes */}
      <div className="bg-warm-white rounded-2xl p-4 mb-8 border border-light-grey">
        <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Weekly Notes</p>
        {editMode ? (
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="What's on your mind this week..."
            className="w-full bg-cream rounded-lg p-3 text-sm text-charcoal border border-light-grey min-h-[100px]"
          />
        ) : (
          <p className="text-warm-grey text-sm italic whitespace-pre-wrap">
            {notes || 'No notes yet — tap edit to add.'}
          </p>
        )}
      </div>
    </div>
  )
}
