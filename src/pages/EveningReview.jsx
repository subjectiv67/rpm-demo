import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/store'
import { ArrowLeft, ArrowRight, Check, Loader2, CheckCircle2, Circle } from 'lucide-react'
import CoachBubble from '../components/CoachBubble'

const TOTAL_STEPS = 5

export default function EveningReview() {
  const navigate = useNavigate()
  const { todayCheckin, saveCheckin, callClaude } = useApp()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [coachResponse, setCoachResponse] = useState(null)
  const [form, setForm] = useState({
    action1_done: todayCheckin?.action1_done || false,
    action2_done: todayCheckin?.action2_done || false,
    action3_done: todayCheckin?.action3_done || false,
    evening_moved_forward: '',
    evening_blockers: '',
    evening_carry_forward: '',
  })

  function set(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleGetCoaching() {
    setLoading(true)
    const response = await callClaude('evening', {
      ...form,
      morning: todayCheckin,
    })
    setCoachResponse(response || "Today's done, Mark. You showed up and that counts. Rest well and come back tomorrow with that same intention.")
    setLoading(false)
  }

  async function closeTheDay() {
    await saveCheckin({
      ...form,
      evening_completed: true,
      claude_evening_response: coachResponse,
    })
    navigate('/')
  }

  function next() {
    if (step === 4 && !coachResponse) {
      handleGetCoaching()
      setStep(5)
    } else if (step < TOTAL_STEPS) {
      setStep(step + 1)
    }
  }

  if (!todayCheckin?.result_focus) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-5">
        <p className="font-heading text-xl text-charcoal mb-2">No morning check-in today</p>
        <p className="text-warm-grey text-sm mb-6">Complete your morning check-in first.</p>
        <button
          onClick={() => navigate('/')}
          className="bg-amber text-charcoal font-semibold rounded-xl px-6 py-3"
        >
          Go back
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <button
          onClick={() => step > 1 ? setStep(step - 1) : navigate('/')}
          className="p-2 text-warm-grey"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex gap-1">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className={`h-1 w-8 rounded-full transition-colors ${
                i < step ? 'bg-amber' : 'bg-light-grey'
              }`}
            />
          ))}
        </div>
        <div className="w-9" />
      </div>

      {/* Content */}
      <div className="flex-1 px-5 pt-4 pb-8">
        {/* Step 1: Completion check */}
        {step === 1 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 1 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-4">Completion Check</h2>
            <p className="text-warm-grey text-sm mb-4">Today's must-do actions — which did you complete?</p>

            <div className="space-y-3">
              {[1, 2, 3].map(num => {
                const text = todayCheckin[`action${num}`]
                const done = form[`action${num}_done`]
                if (!text) return null
                return (
                  <button
                    key={num}
                    onClick={() => set(`action${num}_done`, !done)}
                    className="w-full flex items-center gap-3 text-left p-3 bg-warm-white rounded-xl border border-light-grey transition-colors"
                  >
                    {done ? (
                      <CheckCircle2 size={22} className="text-forest-light shrink-0" />
                    ) : (
                      <Circle size={22} className="text-light-grey shrink-0" />
                    )}
                    <span className={`text-sm ${done ? 'text-charcoal' : 'text-warm-grey'}`}>{text}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Step 2: Results movement */}
        {step === 2 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 2 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-2">Results Movement</h2>
            <p className="text-warm-grey text-sm mb-4">What moved forward on your key Results today?</p>

            <textarea
              value={form.evening_moved_forward}
              onChange={e => set('evening_moved_forward', e.target.value)}
              placeholder="What progress did you make..."
              className="w-full bg-warm-white rounded-xl p-4 text-sm text-charcoal border border-light-grey min-h-[120px] placeholder:text-warm-grey/50"
              autoFocus
            />
          </div>
        )}

        {/* Step 3: Blockers */}
        {step === 3 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 3 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-2">Blockers</h2>
            <p className="text-warm-grey text-sm mb-4">What got in the way or didn't happen — and briefly why?</p>

            <textarea
              value={form.evening_blockers}
              onChange={e => set('evening_blockers', e.target.value)}
              placeholder="What didn't happen and why..."
              className="w-full bg-warm-white rounded-xl p-4 text-sm text-charcoal border border-light-grey min-h-[120px] placeholder:text-warm-grey/50"
              autoFocus
            />
          </div>
        )}

        {/* Step 4: Carry forward */}
        {step === 4 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 4 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-2">Carry Forward</h2>
            <p className="text-warm-grey text-sm mb-4">What are you carrying to tomorrow with intention?</p>

            <textarea
              value={form.evening_carry_forward}
              onChange={e => set('evening_carry_forward', e.target.value)}
              placeholder="What goes on tomorrow's list with renewed commitment..."
              className="w-full bg-warm-white rounded-xl p-4 text-sm text-charcoal border border-light-grey min-h-[120px] placeholder:text-warm-grey/50"
              autoFocus
            />
          </div>
        )}

        {/* Step 5: Coach Response */}
        {step === 5 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 5 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-4">Evening Reflection</h2>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 size={32} className="text-amber animate-spin" />
                <span className="ml-3 text-warm-grey">Reflecting on your day...</span>
              </div>
            ) : (
              <>
                <CoachBubble message={coachResponse} label="Your evening coaching, Mark:" />

                <button
                  onClick={closeTheDay}
                  className="w-full bg-charcoal hover:bg-charcoal/90 text-warm-white font-bold rounded-2xl p-4 mt-6 flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                >
                  <Check size={20} className="text-amber" />
                  Close the day
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      {step < 5 && (
        <div className="px-5 pb-8">
          <button
            onClick={next}
            className="w-full bg-charcoal text-warm-white font-semibold rounded-2xl p-4 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            {step === 4 ? 'Get Evening Coaching' : 'Continue'}
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  )
}
