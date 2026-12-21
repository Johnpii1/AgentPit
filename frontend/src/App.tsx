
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
import LoginPage from './pages/LoginPage'
import RequireAuth from './components/RequireAuth'
import ApprovalWatcher from './components/ApprovalWatcher'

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
            <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
            <Route path="/agents" element={<RequireAuth><AgentsPage /></RequireAuth>} />
            <Route path="/agents/new" element={<RequireAuth><NewAgentPage /></RequireAuth>} />
            <Route path="/policies" element={<RequireAuth><PoliciesPage /></RequireAuth>} />
            <Route path="/simulations" element={<RequireAuth><SimulationsPage /></RequireAuth>} />
            <Route path="/evaluations" element={<RequireAuth><EvaluationPage /></RequireAuth>} />
            <Route path="/evaluations/:runId" element={<EvaluationReportPage />} />
            <Route path="/activity" element={<RequireAuth><ActivityPage /></RequireAuth>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/help" element={<Navigate to="/docs" replace />} />
            <Route path="/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        )}
      </AnimatePresence>
      {!isLoading && <ApprovalWatcher />}
    </>
  )
}

export default App

