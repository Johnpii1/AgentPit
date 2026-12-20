import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { Routes, Route, Navigate } from 'react-router-dom'

import HomePage from './pages/HomePage'
import DashboardPage from './pages/DashboardPage'
import AgentsPage from './pages/AgentsPage'
import NewAgentPage from './pages/NewAgentPage'
import PoliciesPage from './pages/PoliciesPage'
import SimulationsPage from './pages/SimulationsPage'
import EvaluationPage from './pages/EvaluationPage'
import EvaluationReportPage from './pages/EvaluationReportPage'
import ActivityPage from './pages/ActivityPage'
import DocsPage from './pages/DocsPage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'
import LoadingScreen from './components/layout/LoadingScreen'

function App() {
  const [isLoading, setIsLoading] = useState(true)

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoading ? (
          <LoadingScreen
            key="loading-screen"
            onComplete={() => setIsLoading(false)}
          />
        ) : (
          <Routes key="app-routes">
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/agents" element={<AgentsPage />} />
            <Route path="/agents/new" element={<NewAgentPage />} />
            <Route path="/policies" element={<PoliciesPage />} />
            <Route path="/simulations" element={<SimulationsPage />} />
            <Route path="/evaluations" element={<EvaluationPage />} />
            <Route path="/evaluations/:runId" element={<EvaluationReportPage />} />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/help" element={<Navigate to="/docs" replace />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        )}
      </AnimatePresence>
    </>
  )
}

export default App