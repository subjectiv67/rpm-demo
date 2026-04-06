import { useState, useEffect } from 'react'
import { useApp } from '../lib/store'
import { CheckCircle2, Circle, Flame, TrendingUp } from 'lucide-react'
import CoachBubble from '../components/CoachBubble'

const energyEmojis = { 1: '😴', 2: '😔', 3: '😐', 4: '😊', 5: '🔥' }

export default function History() {
  const { checkinHistory, callClaude } = useApp()
  const [patternAnalysis, setPatternAnalysis] = useState(null)
  const [loadingPatterns, setLoadingPatterns] = useState(false)

  // Calculate streak
  function getStreak() {
    let streak = 0
    const sorted = [...checkinHistory].sort((a, b) => b.date.localeCompare(a.date))
    const today = new Date()
    for (let i = 0; i < sorted.length; i++) {
      const expected = new Date(today)
      expected.setDate(today.getDate() - i)
      const expectedStr = expected.toISOString().split('T')[0]
      if (sorted[i]?.date === expectedStr && sorted[i]?.result_focus) {
        streak++
      } else {
        break
      }
    }
    return streak
  }

  async function generatePatterns() {
    setLoadingPatterns(true)
    const response = await callClaude('weekly_patterns', {
      history: checkinHistory.slice(0, 7),
    })
    if (response) setPatternAnalysis(response)
    setLoadingPatterns(false)
  }

  const streak = getStreak()

  // Calendar grid for last 30 days
  function getCalendarDays() {
    const days = []
    const today = new Date()
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const checkin = checkinHistory.find(c => c.date === dateStr)
      days.push({
        date: d,
        dateStr,
        dayLabel: d.toLocaleDateString('en-GB', { weekday: 'narrow' }),
        dayNum: d.getDate(),
        hasMorning: !!checkin?.result_focus,
        hasEvening: !!checkin?.evening_completed,
      })
    }
    return days
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <h1 className="font-heading text-2xl font-bold text-charcoal mb-1">History & Patterns</h1>
      <p className="text-warm-grey text-xs mb-6">Track your consistency and growth</p>

      {/* Streak */}
      <div className="bg-charcoal rounded-2xl p-4 mb-5 flex items-center gap-4">
        <div className="bg-amber/20 rounded-xl p-3">
          <Flame size={28} className="text-amber" />
        </div>
        <div>
          <p className="font-heading text-3xl font-bold text-warm-white">{streak}</p>
          <p className="text-warm-grey text-xs">day streak</p>
        </div>
      </div>

      {/* Calendar */}
      <div className="bg-warm-white rounded-2xl p-4 mb-5 border border-light-grey">
        <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-3">Last 30 Days</p>
        <div className="grid grid-cols-10 gap-1.5">
          {getCalendarDays().map(day => (
            <div
              key={day.dateStr}
              className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-medium ${
                day.hasMorning && day.hasEvening
                  ? 'bg-forest-light text-white'
                  : day.hasMorning
                  ? 'bg-amber/30 text-amber-dark'
                  : 'bg-light-grey/30 text-warm-grey'
              }`}
              title={`${day.dateStr}${day.hasMorning ? ' - morning done' : ''}${day.hasEvening ? ' - evening done' : ''}`}
            >
              {day.dayNum}
            </div>
          ))}
        </div>
        <div className="flex gap-4 mt-3 text-[10px] text-warm-grey">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-forest-light inline-block" /> Both
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-amber/30 inline-block" /> Morning only
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-light-grey/30 inline-block" /> None
          </span>
        </div>
      </div>

      {/* Pattern Analysis */}
      <div className="mb-5">
        {patternAnalysis ? (
          <CoachBubble message={patternAnalysis} label="Weekly Pattern Analysis" />
        ) : (
          <button
            onClick={generatePatterns}
            disabled={loadingPatterns || checkinHistory.length === 0}
            className="w-full bg-charcoal text-warm-white rounded-2xl p-4 flex items-center gap-3 disabled:opacity-50 transition-colors active:scale-[0.98]"
          >
            <TrendingUp size={20} className="text-amber" />
            <div className="text-left">
              <p className="font-medium text-sm">
                {loadingPatterns ? 'Analysing patterns...' : 'Generate Pattern Analysis'}
              </p>
              <p className="text-warm-grey text-xs">
                {checkinHistory.length === 0
                  ? 'Complete some check-ins first'
                  : 'Claude will review your last 7 days'}
              </p>
            </div>
          </button>
        )}
      </div>

      {/* Recent Summaries */}
      <div className="mb-8">
        <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-3">Recent Days</p>
        {checkinHistory.length === 0 ? (
          <p className="text-warm-grey text-sm italic">No check-ins yet. Start your first morning check-in!</p>
        ) : (
          <div className="space-y-2">
            {checkinHistory.slice(0, 14).map(c => {
              const d = new Date(c.date + 'T00:00:00')
              const dateLabel = d.toLocaleDateString('en-GB', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              })
              const doneCount = (c.action1_done ? 1 : 0) + (c.action2_done ? 1 : 0) + (c.action3_done ? 1 : 0)

              return (
                <div key={c.date} className="bg-warm-white rounded-xl p-3 border border-light-grey">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-charcoal text-sm font-medium">{dateLabel}</p>
                    <div className="flex items-center gap-2">
                      {c.energy_score && (
                        <span className="text-sm">{energyEmojis[c.energy_score]}</span>
                      )}
                      <span className="text-[10px] text-warm-grey">{doneCount}/3 done</span>
                      {c.evening_completed && (
                        <CheckCircle2 size={14} className="text-forest-light" />
                      )}
                    </div>
                  </div>
                  {c.result_focus && (
                    <p className="text-warm-grey text-xs truncate">{c.result_focus}</p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
