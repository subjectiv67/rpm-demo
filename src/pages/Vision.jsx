import { useState, useEffect } from 'react'
import { useApp } from '../lib/store'
import { getDailyQuote } from '../lib/quotes'
import { Pencil, Save, X, Plus, Trash2 } from 'lucide-react'

export default function Vision() {
  const { config, updateConfig } = useApp()
  const [editMode, setEditMode] = useState(false)
  const [trueNorth, setTrueNorth] = useState('')
  const [winning, setWinning] = useState([])
  const [assets, setAssets] = useState([])
  const quote = getDailyQuote()

  useEffect(() => {
    setTrueNorth(config.true_north || '')
    try {
      setWinning(JSON.parse(config.winning_looks_like || '[]'))
      setAssets(JSON.parse(config.my_assets || '[]'))
    } catch {
      setWinning([])
      setAssets([])
    }
  }, [config])

  function save() {
    updateConfig('true_north', trueNorth)
    updateConfig('winning_looks_like', JSON.stringify(winning))
    updateConfig('my_assets', JSON.stringify(assets))
    setEditMode(false)
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">Vision</h1>
          <p className="text-warm-grey text-xs">Where you're heading</p>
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

      {/* True North */}
      <div className="bg-charcoal rounded-2xl p-5 mb-5">
        <p className="text-amber text-[10px] font-semibold uppercase tracking-widest mb-3">True North</p>
        {editMode ? (
          <textarea
            value={trueNorth}
            onChange={e => setTrueNorth(e.target.value)}
            className="w-full bg-charcoal/80 rounded-lg p-3 text-warm-white/90 text-sm font-heading italic border border-warm-grey/30 min-h-[100px]"
          />
        ) : (
          <p className="text-warm-white/90 text-sm leading-relaxed font-heading italic">{trueNorth}</p>
        )}
      </div>

      {/* Winning Looks Like */}
      <div className="bg-warm-white rounded-2xl p-5 mb-5 border border-light-grey">
        <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-3">Winning Looks Like</p>
        <div className="space-y-2">
          {winning.map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-forest-light text-sm mt-0.5">✓</span>
              {editMode ? (
                <div className="flex-1 flex gap-1">
                  <input
                    value={item}
                    onChange={e => {
                      const updated = [...winning]
                      updated[i] = e.target.value
                      setWinning(updated)
                    }}
                    className="flex-1 bg-cream rounded px-2 py-1 text-sm border border-light-grey"
                  />
                  <button onClick={() => setWinning(winning.filter((_, j) => j !== i))} className="p-1 text-rust/50 hover:text-rust">
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <p className="text-charcoal text-sm">{item}</p>
              )}
            </div>
          ))}
          {editMode && (
            <button
              onClick={() => setWinning([...winning, ''])}
              className="flex items-center gap-1 text-amber-dark text-sm mt-2 hover:text-amber"
            >
              <Plus size={14} /> Add item
            </button>
          )}
        </div>
      </div>

      {/* My Assets */}
      <div className="bg-warm-white rounded-2xl p-5 mb-5 border border-light-grey">
        <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-3">My Assets</p>
        <div className="space-y-2">
          {assets.map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-amber text-sm mt-0.5">★</span>
              {editMode ? (
                <div className="flex-1 flex gap-1">
                  <input
                    value={item}
                    onChange={e => {
                      const updated = [...assets]
                      updated[i] = e.target.value
                      setAssets(updated)
                    }}
                    className="flex-1 bg-cream rounded px-2 py-1 text-sm border border-light-grey"
                  />
                  <button onClick={() => setAssets(assets.filter((_, j) => j !== i))} className="p-1 text-rust/50 hover:text-rust">
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <p className="text-charcoal text-sm">{item}</p>
              )}
            </div>
          ))}
          {editMode && (
            <button
              onClick={() => setAssets([...assets, ''])}
              className="flex items-center gap-1 text-amber-dark text-sm mt-2 hover:text-amber"
            >
              <Plus size={14} /> Add asset
            </button>
          )}
        </div>
      </div>

      {/* Quote */}
      <div className="bg-charcoal/5 rounded-2xl p-4 mb-8">
        <p className="font-heading italic text-charcoal/80 text-sm leading-relaxed">
          "{quote.text}"
        </p>
        <p className="text-amber-dark text-xs mt-2 font-medium">— {quote.author}</p>
      </div>
    </div>
  )
}
