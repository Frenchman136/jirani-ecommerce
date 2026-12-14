import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import App from './App'
import { AppProvider } from './context/AppContext'
import './index.css'

// The double-click file has no server, so it uses # addresses.
const Router = import.meta.env.MODE === 'single' ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <AppProvider><App /></AppProvider>
    </Router>
  </StrictMode>,
)
