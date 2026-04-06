import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import { supabase, isSupabaseConfigured } from './supabase'
import { CATEGORIES, TRUE_NORTH, WINNING_LOOKS_LIKE, MY_ASSETS, PROTECTED_ACTIVITIES } from './seedData'

const AppContext = createContext(null)

function todayStr() {
  const d = new Date()
  return d.toISOString().split('T')[0]
}

function formatDateUK(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const DEFAULT_CONFIG = {
  true_north: TRUE_NORTH,
  winning_looks_like: JSON.stringify(WINNING_LOOKS_LIKE),
  my_assets: JSON.stringify(MY_ASSETS),
  weekly_notes: '',
  weekly_priorities: JSON.stringify([
    'Complete morning RPM check-in every day this week',
    '3 investor meetings booked and prepped',
    'CTO candidate pipeline — 5 new conversations',
    'Ship enterprise tier billing integration',
    'Date night with Sam — protected, non-negotiable',
  ]),
  ninety_day_focus: JSON.stringify([
    'Series A term sheet signed with tier-one lead',
    'CTO hired and onboarded into the team',
    'MRR from $80K to $120K with enterprise tier live',
    'Team hiring plan executed — 3 key roles filled',
    'RPM system fully integrated as daily operating rhythm',
  ]),
}

export function AppProvider({ children }) {
  const [categories, setCategories] = useState(CATEGORIES)
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [todayCheckin, setTodayCheckin] = useState(null)
  const [checkinHistory, setCheckinHistory] = useState([])
  const [dayBlocks, setDayBlocks] = useState(() => {
    try {
      const saved = localStorage.getItem(`rpm-blocks-${todayStr()}`)
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })
  const [loading, setLoading] = useState(true)

  // Persist day blocks to localStorage
  const updateDayBlocks = useCallback((blocks) => {
    setDayBlocks(blocks)
    localStorage.setItem(`rpm-blocks-${todayStr()}`, JSON.stringify(blocks))
  }, [])

  // Load data
  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    if (isSupabaseConfigured()) {
      try {
        // Load categories
        const { data: cats } = await supabase
          .from('categories')
          .select('*, map_actions(*)')
          .order('sort_order')
        if (cats?.length) {
          setCategories(cats.map(c => ({
            ...c,
            map_actions: (c.map_actions || []).sort((a, b) => a.sort_order - b.sort_order),
          })))
        } else {
          await seedDatabase()
        }

        // Load config
        const { data: configRows } = await supabase.from('config').select('*')
        if (configRows?.length) {
          const configMap = {}
          configRows.forEach(r => { configMap[r.key] = r.value })
          setConfig(prev => ({ ...prev, ...configMap }))
        } else {
          await seedConfig()
        }

        // Load today's check-in
        const { data: todayData } = await supabase
          .from('daily_checkins')
          .select('*')
          .eq('date', todayStr())
          .single()
        if (todayData) setTodayCheckin(todayData)

        // Load history (last 30 days)
        const { data: history } = await supabase
          .from('daily_checkins')
          .select('*')
          .order('date', { ascending: false })
          .limit(30)
        if (history) setCheckinHistory(history)
      } catch (err) {
        console.error('Error loading data:', err)
      }
    }
    setLoading(false)
  }

  async function seedDatabase() {
    if (!isSupabaseConfigured()) return
    for (const cat of CATEGORIES) {
      const { map_actions, ...catData } = cat
      await supabase.from('categories').upsert({
        ...catData,
        updated_at: new Date().toISOString(),
      })
      for (let i = 0; i < map_actions.length; i++) {
        await supabase.from('map_actions').upsert({
          ...map_actions[i],
          category_id: cat.id,
          sort_order: i + 1,
        })
      }
    }
  }

  async function seedConfig() {
    if (!isSupabaseConfigured()) return
    const rows = Object.entries(DEFAULT_CONFIG).map(([key, value]) => ({ key, value }))
    await supabase.from('config').upsert(rows)
  }

  // Save check-in
  const saveCheckin = useCallback(async (data) => {
    const checkin = { ...data, date: todayStr() }
    setTodayCheckin(prev => prev ? { ...prev, ...checkin } : checkin)

    if (isSupabaseConfigured()) {
      const { error } = await supabase
        .from('daily_checkins')
        .upsert(checkin, { onConflict: 'date' })
      if (error) console.error('Error saving check-in:', error)
    }

    // Update history
    setCheckinHistory(prev => {
      const filtered = prev.filter(c => c.date !== todayStr())
      return [{ ...checkin }, ...filtered]
    })
  }, [])

  // Update category
  const updateCategory = useCallback(async (id, updates) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))
    if (isSupabaseConfigured()) {
      const { map_actions, ...catUpdates } = updates
      if (Object.keys(catUpdates).length) {
        await supabase.from('categories').update({
          ...catUpdates,
          updated_at: new Date().toISOString(),
        }).eq('id', id)
      }
    }
  }, [])

  // Update MAP actions
  const updateMapActions = useCallback(async (categoryId, actions) => {
    setCategories(prev => prev.map(c =>
      c.id === categoryId ? { ...c, map_actions: actions } : c
    ))
    if (isSupabaseConfigured()) {
      // Delete existing and re-insert
      await supabase.from('map_actions').delete().eq('category_id', categoryId)
      const rows = actions.map((a, i) => ({
        id: a.id,
        category_id: categoryId,
        action_text: a.action_text,
        sort_order: i + 1,
        is_starred: a.is_starred || false,
      }))
      if (rows.length) await supabase.from('map_actions').insert(rows)
    }
  }, [])

  // Update config
  const updateConfig = useCallback(async (key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }))
    if (isSupabaseConfigured()) {
      await supabase.from('config').upsert({ key, value })
    }
  }, [])

  // Call Claude API
  const callClaude = useCallback(async (type, data) => {
    try {
      const res = await fetch('/api/claude', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, data, history: checkinHistory.slice(0, 7) }),
      })
      if (!res.ok) throw new Error('Claude API error')
      const json = await res.json()
      return json.response
    } catch (err) {
      console.error('Claude API error:', err)
      return null
    }
  }, [checkinHistory])

  const value = {
    categories,
    config,
    todayCheckin,
    checkinHistory,
    loading,
    dayBlocks,
    updateDayBlocks,
    saveCheckin,
    updateCategory,
    updateMapActions,
    updateConfig,
    callClaude,
    todayStr,
    formatDateUK,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be inside AppProvider')
  return ctx
}
