import { Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './lib/store'
import NavBar from './components/NavBar'
import Today from './pages/Today'
import MyPlan from './pages/MyPlan'
import ThisWeek from './pages/ThisWeek'
import History from './pages/History'
import Vision from './pages/Vision'
import MorningCheckin from './pages/MorningCheckin'
import EveningReview from './pages/EveningReview'

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-cream pb-20">
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/plan" element={<MyPlan />} />
          <Route path="/week" element={<ThisWeek />} />
          <Route path="/history" element={<History />} />
          <Route path="/vision" element={<Vision />} />
          <Route path="/checkin/morning" element={<MorningCheckin />} />
          <Route path="/checkin/evening" element={<EveningReview />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <NavBar />
      </div>
    </AppProvider>
  )
}
