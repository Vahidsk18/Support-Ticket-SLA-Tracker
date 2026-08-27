import { useEffect, useState } from 'react'

import Login from './pages/Login'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import TicketsPage from './pages/TicketsPage'
import TicketDetails from './components/TicketDetails'
import AppLayout from './layout/AppLayout'

import { getToken, getUserRole, logout, type UserRole } from './utils/auth'
type Page = 'dashboard' | 'tickets'

type AuthPage = 'login' | 'register'

function App () {
  const [activePage, setActivePage] = useState<Page>('dashboard')

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)

  const [token, setToken] = useState<string | null>(null)

  const [role, setRole] = useState<UserRole | null>(null)

  const [authPage, setAuthPage] = useState<AuthPage>('login')

  const [authReady, setAuthReady] = useState(false)

  /* =====================================================
     Load authentication
  ===================================================== */

  useEffect(() => {
    const storedToken = getToken()

    if (storedToken) {
      const userRole = getUserRole()

      if (userRole) {
        setToken(storedToken)
        setRole(userRole)
      } else {
        logout()
      }
    }

    setAuthReady(true)
  }, [])

  /* =====================================================
     Login successful
  ===================================================== */

  const handleLogin = () => {
    const newToken = getToken()

    const userRole = getUserRole()

    if (!newToken || !userRole) {
      console.error('Login succeeded but JWT/role is missing')

      return
    }

    setToken(newToken)
    setRole(userRole)

    setActivePage('dashboard')
    setSelectedTicketId(null)
  }

  /* =====================================================
     Logout
  ===================================================== */

  const handleLogout = () => {
    logout()

    setToken(null)
    setRole(null)

    setSelectedTicketId(null)
    setActivePage('dashboard')
    setAuthPage('login')
  }

  /* =====================================================
     Navigation
  ===================================================== */

  const handleNavigate = (nextPage: Page) => {
    setActivePage(nextPage)
    setSelectedTicketId(null)
  }

  /* =====================================================
     View ticket
  ===================================================== */

  const handleViewTicket = (ticketId: string) => {
    setSelectedTicketId(ticketId)
  }

  /* =====================================================
     Back to tickets
  ===================================================== */

  const handleBackToTickets = () => {
    setSelectedTicketId(null)
    setActivePage('tickets')
  }

  /* =====================================================
     Loading
  ===================================================== */

  if (!authReady) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-slate-50'>
        <div className='text-sm text-slate-500'>Loading...</div>
      </div>
    )
  }

  /* =====================================================
     Not authenticated
  ===================================================== */

  if (!token || !role) {
    if (authPage === 'register') {
      return (
        <RegisterPage
          onRegister={() => {
            setAuthPage('login')
          }}
          onLogin={() => {
            setAuthPage('login')
          }}
        />
      )
    }

    return (
      <Login
        onLogin={handleLogin}
        onRegister={() => {
          setAuthPage('register')
        }}
      />
    )
  }

  /* =====================================================
     Ticket details
  ===================================================== */

  if (selectedTicketId) {
    return (
      <AppLayout
        activePage='tickets'
        onNavigate={handleNavigate}
        role={role}
        onLogout={handleLogout}
      >
        <button
          onClick={handleBackToTickets}
          className='mb-6 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50'
        >
          ← Back to Tickets
        </button>

        <TicketDetails ticketId={selectedTicketId} userRole={role} />
      </AppLayout>
    )
  }

  /* =====================================================
     Dashboard
  ===================================================== */

  if (activePage === 'dashboard') {
    return (
      <AppLayout
        activePage='dashboard'
        onNavigate={handleNavigate}
        role={role}
        onLogout={handleLogout}
      >
        <DashboardPage />
      </AppLayout>
    )
  }

  /* =====================================================
     Tickets
  ===================================================== */

  return (
    <AppLayout
      activePage='tickets'
      onNavigate={handleNavigate}
      role={role}
      onLogout={handleLogout}
    >
      <TicketsPage onViewTicket={handleViewTicket} role={role} />
    </AppLayout>
  )
}

export default App
