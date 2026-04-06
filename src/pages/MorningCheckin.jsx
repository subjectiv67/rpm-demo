import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/store'
import { ArrowLeft, ArrowRight, Zap, Loader2 } from 'lucide-react'
import EnergySelector from '../components/EnergySelector'
import CoachBubble from '../components/CoachBubble'

const TOTAL_STEPS = 6

export default function MorningCheckin() {
  const navigate = useNavigate()
  const { checkinHistory, saveCheckin, callClaude } = useApp()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [coachResponse, setCoachResponse] = useState(null)
  const [form, setForm] = useState({
    carry_forward: '',
    result_focus: '',
    purpose: '',
    action1: '',
    action2: '',
    action3: '',
    energy_score: 3,
  })

  // Yesterday's data
  const yesterday = checkinHistory.find(c => {
    const d = new Date(c.date + 'T00:00:00')
    const today = new Date()
    const diff = Math.floor((today - d) / (1000 * 60 * 60 * 24))
    return diff === 1
  })

  const yesterdayDone = yesterday
    ? (yesterday.action1_done ? 1 : 0) + (yesterday.action2_done ? 1 : 0) + (yesterday.action3_done ? 1 : 0)
    : 0

  function set(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleGetCoaching() {
    setLoading(true)
    const response = await callClaude('morning', form)
    setCoachResponse(response || "You've set clear intentions today, Mark. Stay locked in on your Result — everything else is noise. Go make it happen.")
    setLoading(false)
  }

  async function lockItIn() {
    await saveCheckin({
      ...form,
      claude_morning_response: coachResponse,
      action1_done: false,
      action2_done: false,
      action3_done: false,
    })
    navigate('/')
  }

  function canProceed() {
    switch (step) {
      case 1: return true
      case 2: return form.result_focus.trim().length > 0
      case 3: return form.purpose.trim().length > 0
      case 4: return form.action1.trim().length > 0
      case 5: return true
      case 6: return !!coachResponse
      default: return true
    }
  }

  function next() {
    if (step === 5 && !coachResponse) {
      handleGetCoaching()
      setStep(6)
    } else if (step < TOTAL_STEPS) {
      setStep(step + 1)
    }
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
              className={`h-1 w-6 rounded-full transition-colors ${
                i < step ? 'bg-amber' : 'bg-light-grey'
              }`}
            />
          ))}
        </div>
        <div className="w-9" />
      </div>

      {/* Content */}
      <div className="flex-1 px-5 pt-4 pb-8">
        {/* Step 1: Yesterday Review */}
        {step === 1 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 1 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-4">Yesterday Review</h2>

            {yesterday ? (
              <div className="bg-warm-white rounded-xl p-4 border border-light-grey mb-4">
                <p className="text-warm-grey text-xs mb-1">Yesterday you committed to:</p>
                <p className="text-charcoal text-sm font-medium mb-2">{yesterday.result_focus}</p>
                <p className="text-warm-grey text-xs">
                  You completed <span className="text-amber-dark font-semibold">{yesterdayDone} of 3</span> actions.
                </p>
              </div>
            ) : (
              <p className="text-warm-grey text-sm italic mb-4">No check-in data from yesterday.</p>
            )}

            <label className="block text-charcoal text-sm font-medium mb-2">
              What's carrying forward from yesterday?
            </label>
            <textarea
              value={form.carry_forward}
              onChange={e => set('carry_forward', e.target.value)}
              placeholder="Anything unfinished, lessons learned, or momentum to keep..."
              className="w-full bg-warm-white rounded-xl p-4 text-sm text-charcoal border border-light-grey min-h-[100px] placeholder:text-warm-grey/50"
            />
          </div>
        )}

        {/* Step 2: Result */}
        {step === 2 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 2 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-2">Today's Result</h2>
            <p className="text-warm-grey text-sm mb-4">Not a task — a specific outcome you're committed to creating.</p>

            <textarea
              value={form.result_focus}
              onChange={e => set('result_focus', e.target.value)}
              placeholder="What is your single most important Result focus today?"
              className="w-full bg-warm-white rounded-xl p-4 text-sm text-charcoal border border-light-grey min-h-[120px] placeholder:text-warm-grey/50"
              autoFocus
            />
          </div>
        )}

        {/* Step 3: Purpose */}
        {step === 3 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 3 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-2">Today's Purpose</h2>
            <p className="text-warm-grey text-sm mb-4">The emotional fuel. Why is this a must today?</p>

            <textarea
              value={form.purpose}
              onChange={e => set('purpose', e.target.value)}
              placeholder="Why does this matter RIGHT NOW?"
              className="w-full bg-warm-white rounded-xl p-4 text-sm text-charcoal border border-light-grey min-h-[120px] placeholder:text-warm-grey/50"
              autoFocus
            />
          </div>
        )}

        {/* Step 4: Actions */}
        {step === 4 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 4 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-2">3 Must-Do Actions</h2>
            <p className="text-warm-grey text-sm mb-4">Your non-negotiable actions today.</p>

            <div className="space-y-3">
              {[1, 2, 3].map(num => (
                <div key={num}>
                  <label className="text-charcoal text-xs font-medium mb-1 block">Must-Do #{num}</label>
                  <input
                    value={form[`action${num}`]}
                    onChange={e => set(`action${num}`, e.target.value)}
                    placeholder={`Action ${num}...`}
                    className="w-full bg-warm-white rounded-xl px-4 py-3 text-sm text-charcoal border border-light-grey placeholder:text-warm-grey/50"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Energy */}
        {step === 5 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 5 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-2">State Check</h2>
            <p className="text-warm-grey text-sm mb-6">How are you feeling going into today?</p>

            <EnergySelector value={form.energy_score} onChange={v => set('energy_score', v)} />
          </div>
        )}

        {/* Step 6: Coach Response */}
        {step === 6 && (
          <div>
            <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">Step 6 of {TOTAL_STEPS}</p>
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-4">Your Focus Today</h2>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 size={32} className="text-amber animate-spin" />
                <span className="ml-3 text-warm-grey">Getting your coaching...</span>
              </div>
            ) : (
              <>
                <CoachBubble message={coachResponse} label="Here's your focus for today, Mark:" />

                <button
                  onClick={lockItIn}
                  className="w-full bg-amber hover:bg-amber-dark text-charcoal font-bold rounded-2xl p-4 mt-6 flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                >
                  <Zap size={20} />
                  Lock it in
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      {step < 6 && (
        <div className="px-5 pb-8">
          <button
            onClick={next}
            disabled={!canProceed()}
            className="w-full bg-charcoal text-warm-white font-semibold rounded-2xl p-4 flex items-center justify-center gap-2 disabled:opacity-40 transition-all active:scale-[0.98]"
          >
            {step === 5 ? 'Get Coaching' : 'Continue'}
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  )
}
