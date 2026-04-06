import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/store'
import { getDailyQuote } from '../lib/quotes'
import { PROTECTED_ACTIVITIES } from '../lib/seedData'
import { Sun, Moon, CheckCircle2, Circle } from 'lucide-react'
import CoachBubble from '../components/CoachBubble'
import DayPlanner from '../components/DayPlanner'

export default function Today() {
  const { config, todayCheckin, saveCheckin, loading, dayBlocks, updateDayBlocks, todayStr } = useApp()
  const navigate = useNavigate()
  const quote = getDailyQuote()
  const now = new Date()
  const hour = now.getHours()
  const isAfternoon = hour >= 17

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const hasMorning = !!todayCheckin?.result_focus
  const hasEvening = !!todayCheckin?.evening_completed

  function toggleAction(num) {
    const key = `action${num}_done`
    saveCheckin({ [key]: !todayCheckin?.[key] })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-amber animate-pulse font-heading text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      {/* Header */}
      <div className="mb-6">
        <p className="text-warm-grey text-sm">{greeting}</p>
        <h1 className="font-heading text-3xl font-bold text-charcoal">Alex.</h1>
        <p className="text-warm-grey text-xs mt-1">{today}</p>
      </div>

      {/* True North */}
      <div className="bg-charcoal rounded-2xl p-4 mb-5">
        <p className="text-amber text-[10px] font-semibold uppercase tracking-widest mb-2">True North</p>
        <p className="text-warm-white/90 text-sm leading-relaxed font-heading italic">
          {config.true_north}
        </p>
      </div>

      {/* Morning Check-In CTA */}
      {!hasMorning && (
        <button
          onClick={() => navigate('/checkin/morning')}
          className="w-full bg-amber hover:bg-amber-dark text-charcoal font-semibold rounded-2xl p-5 mb-5 flex items-center gap-3 transition-colors active:scale-[0.98]"
        >
          <Sun size={24} />
          <div className="text-left">
            <p className="font-heading text-lg">Morning Check-In</p>
            <p className="text-charcoal/70 text-sm">Set your Result, Purpose and actions for today</p>
          </div>
        </button>
      )}

      {/* Evening Review CTA */}
      {hasMorning && !hasEvening && isAfternoon && (
        <button
          onClick={() => navigate('/checkin/evening')}
          className="w-full bg-charcoal hover:bg-charcoal/90 text-warm-white rounded-2xl p-5 mb-5 flex items-center gap-3 transition-colors active:scale-[0.98] border border-amber/30"
        >
          <Moon size={24} className="text-amber" />
          <div className="text-left">
            <p className="font-heading text-lg">Evening Review</p>
            <p className="text-warm-grey text-sm">Close the day with intention</p>
          </div>
        </button>
      )}

      {/* Today's Focus */}
      {hasMorning && (
        <div className="bg-warm-white rounded-2xl p-5 mb-5 border border-light-grey">
          <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-3">Today's Result</p>
          <p className="font-heading text-lg text-charcoal mb-3">{todayCheckin.result_focus}</p>

          <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Purpose</p>
          <p className="text-warm-grey text-sm italic mb-4">{todayCheckin.purpose}</p>

          <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-3">Must-Do Actions</p>
          <div className="space-y-2">
            {[1, 2, 3].map(num => {
              const text = todayCheckin[`action${num}`]
              const done = todayCheckin[`action${num}_done`]
              if (!text) return null
              return (
                <button
                  key={num}
                  onClick={() => toggleAction(num)}
                  className="w-full flex items-center gap-3 text-left p-2 rounded-lg hover:bg-cream transition-colors"
                >
                  {done ? (
                    <CheckCircle2 size={20} className="text-forest-light shrink-0" />
                  ) : (
                    <Circle size={20} className="text-light-grey shrink-0" />
                  )}
                  <span className={`text-sm ${done ? 'line-through text-warm-grey' : 'text-charcoal'}`}>
                    {text}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Day Planner */}
      {hasMorning && (
        <div className="mb-5">
          <DayPlanner
            actions={[todayCheckin?.action1, todayCheckin?.action2, todayCheckin?.action3].filter(Boolean)}
            blocks={dayBlocks}
            onBlocksChange={updateDayBlocks}
            dateStr={todayStr()}
          />
        </div>
      )}

      {/* Coach Response */}
      {todayCheckin?.claude_morning_response && (
        <CoachBubble message={todayCheckin.claude_morning_response} label="Today's Coaching" />
      )}
      {todayCheckin?.claude_evening_response && (
        <CoachBubble message={todayCheckin.claude_evening_response} label="Evening Reflection" />
      )}

      {/* Protected Activities */}
      <div className="mb-5">
        <p className="text-warm-grey text-[10px] font-semibold uppercase tracking-widest mb-3">Protected Non-Negotiables</p>
        <div className="grid grid-cols-2 gap-2">
          {PROTECTED_ACTIVITIES.map(a => (
            <div key={a.name} className="bg-warm-white rounded-xl p-3 border border-light-grey">
              <span className="text-lg">{a.icon}</span>
              <p className="text-charcoal text-sm font-medium mt-1">{a.name}</p>
              <p className="text-warm-grey text-[10px]">{a.frequency}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Quote */}
      <div className="bg-charcoal/5 rounded-2xl p-4 mb-8">
        <p className="font-heading italic text-charcoal/80 text-sm leading-relaxed">
          "{quote.text}"
        </p>
        <p className="text-amber-dark text-xs mt-2 font-medium">— {quote.author}</p>
      </div>

      {/* Completed badge */}
      {hasEvening && (
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-forest/10 text-forest px-4 py-2 rounded-full">
            <CheckCircle2 size={16} />
            <span className="text-sm font-medium">Day complete</span>
          </div>
        </div>
      )}
    </div>
  )
}
