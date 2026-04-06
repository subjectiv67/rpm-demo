import { useState } from 'react'
import { useApp } from '../lib/store'
import { Pencil, Save, X, Plus, Trash2, Star } from 'lucide-react'
import StatusLight from '../components/StatusLight'
import HorizonTag from '../components/HorizonTag'

export default function MyPlan() {
  const { categories, updateCategory, updateMapActions } = useApp()
  const [editMode, setEditMode] = useState(false)
  const [expanded, setExpanded] = useState(null)
  const [editData, setEditData] = useState({})

  function startEdit() {
    const data = {}
    categories.forEach(c => {
      data[c.id] = {
        name: c.name,
        result: c.result,
        purpose: c.purpose,
        map_actions: c.map_actions.map(a => ({ ...a })),
      }
    })
    setEditData(data)
    setEditMode(true)
  }

  async function saveAll() {
    for (const cat of categories) {
      const ed = editData[cat.id]
      if (ed) {
        await updateCategory(cat.id, {
          name: ed.name,
          result: ed.result,
          purpose: ed.purpose,
        })
        await updateMapActions(cat.id, ed.map_actions)
      }
    }
    setEditMode(false)
  }

  function updateEditField(catId, field, value) {
    setEditData(prev => ({
      ...prev,
      [catId]: { ...prev[catId], [field]: value },
    }))
  }

  function updateEditAction(catId, actionIdx, value) {
    setEditData(prev => {
      const actions = [...prev[catId].map_actions]
      actions[actionIdx] = { ...actions[actionIdx], action_text: value }
      return { ...prev, [catId]: { ...prev[catId], map_actions: actions } }
    })
  }

  function addAction(catId) {
    setEditData(prev => {
      const actions = [...prev[catId].map_actions, {
        id: `new-${Date.now()}`,
        action_text: '',
        is_starred: false,
      }]
      return { ...prev, [catId]: { ...prev[catId], map_actions: actions } }
    })
  }

  function removeAction(catId, actionIdx) {
    setEditData(prev => {
      const actions = prev[catId].map_actions.filter((_, i) => i !== actionIdx)
      return { ...prev, [catId]: { ...prev[catId], map_actions: actions } }
    })
  }

  function handleStatusToggle(catId, newStatus) {
    updateCategory(catId, { status: newStatus })
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">My Plan</h1>
          <p className="text-warm-grey text-xs">9 RPM Categories</p>
        </div>
        {editMode ? (
          <div className="flex gap-2">
            <button
              onClick={() => setEditMode(false)}
              className="p-2 rounded-lg bg-light-grey/50 text-warm-grey"
            >
              <X size={18} />
            </button>
            <button
              onClick={saveAll}
              className="p-2 rounded-lg bg-forest text-white"
            >
              <Save size={18} />
            </button>
          </div>
        ) : (
          <button
            onClick={startEdit}
            className="p-2 rounded-lg bg-light-grey/50 text-warm-grey hover:text-charcoal transition-colors"
          >
            <Pencil size={18} />
          </button>
        )}
      </div>

      <div className="space-y-3 pb-8">
        {categories.map(cat => {
          const isExpanded = expanded === cat.id
          const ed = editData[cat.id]

          return (
            <div
              key={cat.id}
              className="bg-warm-white rounded-2xl border border-light-grey overflow-hidden"
            >
              {/* Card header */}
              <button
                onClick={() => setExpanded(isExpanded ? null : cat.id)}
                className="w-full flex items-center gap-3 p-4 text-left"
              >
                <span className="text-2xl">{cat.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {editMode ? (
                      <input
                        value={ed?.name || cat.name}
                        onChange={e => updateEditField(cat.id, 'name', e.target.value)}
                        onClick={e => e.stopPropagation()}
                        className="font-heading font-semibold text-charcoal bg-cream rounded px-2 py-0.5 text-sm w-full"
                      />
                    ) : (
                      <h3 className="font-heading font-semibold text-charcoal text-sm truncate">
                        {cat.name}
                      </h3>
                    )}
                  </div>
                  <p className="text-warm-grey text-xs truncate mt-0.5">
                    {cat.result.slice(0, 60)}...
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <HorizonTag horizon={cat.horizon} />
                  <StatusLight
                    status={cat.status}
                    onToggle={(s) => handleStatusToggle(cat.id, s)}
                  />
                </div>
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <div className="px-4 pb-4 border-t border-light-grey/50 pt-3">
                  <div className="mb-4">
                    <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-1">Result</p>
                    {editMode ? (
                      <textarea
                        value={ed?.result || cat.result}
                        onChange={e => updateEditField(cat.id, 'result', e.target.value)}
                        className="w-full bg-cream rounded-lg p-2 text-sm text-charcoal border border-light-grey min-h-[60px]"
                      />
                    ) : (
                      <p className="text-charcoal text-sm leading-relaxed">{cat.result}</p>
                    )}
                  </div>

                  <div className="mb-4">
                    <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-1">Purpose</p>
                    {editMode ? (
                      <textarea
                        value={ed?.purpose || cat.purpose}
                        onChange={e => updateEditField(cat.id, 'purpose', e.target.value)}
                        className="w-full bg-cream rounded-lg p-2 text-sm text-charcoal border border-light-grey min-h-[80px]"
                      />
                    ) : (
                      <p className="text-warm-grey text-sm leading-relaxed italic">{cat.purpose}</p>
                    )}
                  </div>

                  <div>
                    <p className="text-amber-dark text-[10px] font-semibold uppercase tracking-widest mb-2">MAP Actions</p>
                    <div className="space-y-1.5">
                      {(editMode ? ed?.map_actions : cat.map_actions)?.map((action, i) => (
                        <div key={action.id} className="flex items-start gap-2">
                          <Star
                            size={14}
                            className={`mt-1 shrink-0 ${
                              action.is_starred ? 'fill-amber text-amber' : 'text-light-grey'
                            }`}
                          />
                          {editMode ? (
                            <div className="flex-1 flex gap-1">
                              <input
                                value={action.action_text}
                                onChange={e => updateEditAction(cat.id, i, e.target.value)}
                                className="flex-1 bg-cream rounded px-2 py-1 text-sm border border-light-grey"
                              />
                              <button
                                onClick={() => removeAction(cat.id, i)}
                                className="p-1 text-rust/50 hover:text-rust"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ) : (
                            <p className="text-sm text-charcoal">{action.action_text}</p>
                          )}
                        </div>
                      ))}
                      {editMode && (
                        <button
                          onClick={() => addAction(cat.id)}
                          className="flex items-center gap-1 text-amber-dark text-sm mt-2 hover:text-amber"
                        >
                          <Plus size={14} /> Add action
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
