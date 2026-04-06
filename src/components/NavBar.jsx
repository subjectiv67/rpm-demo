import { useLocation, useNavigate } from 'react-router-dom'
import { Home, Target, Calendar, BarChart3, Compass } from 'lucide-react'

const tabs = [
  { path: '/', icon: Home, label: 'Today' },
  { path: '/plan', icon: Target, label: 'My Plan' },
  { path: '/week', icon: Calendar, label: 'This Week' },
  { path: '/history', icon: BarChart3, label: 'History' },
  { path: '/vision', icon: Compass, label: 'Vision' },
]

export default function NavBar() {
  const location = useLocation()
  const navigate = useNavigate()

  // Hide navbar on check-in flows
  if (location.pathname.startsWith('/checkin')) return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-charcoal border-t border-warm-grey/20 pb-[env(safe-area-inset-bottom)] z-50">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {tabs.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 transition-colors ${
                active ? 'text-amber' : 'text-warm-grey'
              }`}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 1.5} />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
