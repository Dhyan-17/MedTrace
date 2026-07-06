import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { DegreeProvider } from './context/DegreeContext'
import { ToastProvider } from './components/ui/Toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <DegreeProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </DegreeProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)

