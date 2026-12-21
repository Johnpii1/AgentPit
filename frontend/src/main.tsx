
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './lib/AuthContext'
import './index.css'

// Apply the saved theme before React renders.
const savedTheme = localStorage.getItem('agentpit-theme')

document.documentElement.classList.toggle(
  'dark',
  savedTheme === 'dark',
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider><App /></AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)

