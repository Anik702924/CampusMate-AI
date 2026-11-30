import { useEffect, useState } from 'react'
import { Navigate, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, MessageSquareText, FileText, StickyNote, ClipboardCheck,
  CalendarDays, ListChecks, ChartNoAxesCombined, BriefcaseBusiness, Settings,
  ShieldCheck, Menu, X, LogOut, ChevronDown
} from 'lucide-react'
import { Button, LoadingState } from '../components/UI'
import { ApiError, api } from '../services/api'

type CurrentUser = { id: string; name: string; email: string; role: 'student' | 'admin' }

const groups = [
  { label: 'Workspace', items: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/assistant', label: 'AI Study Assistant', icon: MessageSquareText },
    { to: '/summarizer', label: 'Notes & Summaries', icon: FileText },
    { to: '/notes', label: 'Notes Library', icon: StickyNote },
  ]},
  { label: 'Study', items: [
    { to: '/quizzes', label: 'Quiz Generator', icon: ClipboardCheck },
    { to: '/quiz-history', label: 'Quiz History', icon: ClipboardCheck },
    { to: '/planner', label: 'Study Planner', icon: CalendarDays },
    { to: '/calendar', label: 'Calendar', icon: CalendarDays },
    { to: '/assignments', label: 'Assignments', icon: ListChecks },
  ]},
  { label: 'Growth', items: [
    { to: '/progress', label: 'Academic Progress', icon: ChartNoAxesCombined },
    { to: '/career', label: 'Career Assistant', icon: BriefcaseBusiness },
  ]},
]

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const [authStatus, setAuthStatus] = useState<'checking' | 'authenticated' | 'unauthenticated' | 'error'>('checking')
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)
  const [authError, setAuthError] = useState('')
  const [sessionCheck, setSessionCheck] = useState(0)
  const [signOutError, setSignOutError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    let active = true
    setAuthStatus('checking')
    api<CurrentUser>('/auth/me')
      .then(user => {
        if (!active) return
        setCurrentUser(user)
        setAuthStatus('authenticated')
      })
      .catch(error => {
        if (!active) return
        if (error instanceof ApiError && error.status === 401) {
          setAuthStatus('unauthenticated')
        } else {
          setAuthError(error instanceof Error ? error.message : 'Could not verify your session.')
          setAuthStatus('error')
        }
      })
    return () => { active = false }
  }, [sessionCheck])

  const signOut = async () => {
    setSignOutError('')
    try {
      await api('/auth/logout', { method: 'POST' })
      navigate('/login', { replace: true })
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : 'Could not sign out.')
    }
  }

  if (authStatus === 'checking') return <LoadingState label="Checking your session..." />
  if (authStatus === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (authStatus === 'error') {
    return (
      <div className="mx-auto mt-20 max-w-md rounded-lg border border-[#e2e7ef] bg-white p-6 text-center">
        <p role="alert" className="text-sm text-[#a43636]">Could not verify your session: {authError}</p>
        <Button className="mt-4" onClick={() => setSessionCheck(value => value + 1)}>Retry</Button>
      </div>
    )
  }

  const displayName = currentUser?.name || 'Student'
  const initials = displayName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('') || 'ST'

  const nav = (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#e3e7ef] bg-white md:static md:z-auto">
      <div className="flex h-16 items-center justify-between border-b border-[#edf0f5] px-5">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-left">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#3158c7] text-sm font-bold text-white">C</div>
          <span className="font-bold text-[#1b2942]">CampusMate <span className="text-[#3158c7]">AI</span></span>
        </button>
        <button className="md:hidden" onClick={() => setOpen(false)} aria-label="Close navigation"><X className="h-5 w-5" /></button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map(group => (
          <div key={group.label} className="mb-5">
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[#9aa4b5]">{group.label}</p>
            {group.items.map(item => (
              <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className={({ isActive }) => `mb-1 flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition ${isActive ? 'bg-[#edf2ff] text-[#3158c7]' : 'text-[#59677d] hover:bg-[#f4f6f9] hover:text-[#26324a]'}`}>
                <item.icon className="h-[18px] w-[18px]" />{item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-[#edf0f5] p-3">
        {signOutError && <p role="alert" className="mb-2 text-xs text-[#a43636]">{signOutError}</p>}
        {currentUser?.role === 'admin' && <NavLink to="/admin" onClick={() => setOpen(false)} className="mb-1 flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-[#59677d] hover:bg-[#f4f6f9]"><ShieldCheck className="h-[18px] w-[18px]" />Admin</NavLink>}
        <NavLink to="/settings" onClick={() => setOpen(false)} className="mb-1 flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-[#59677d] hover:bg-[#f4f6f9]"><Settings className="h-[18px] w-[18px]" />Settings</NavLink>
        <button onClick={() => void signOut()} className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-[#59677d] hover:bg-[#f4f6f9]"><LogOut className="h-[18px] w-[18px]" />Sign out</button>
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen bg-[#f7f8fa] md:flex">
      {open && <button aria-label="Close navigation overlay" className="fixed inset-0 z-30 bg-[#111827]/30 md:hidden" onClick={() => setOpen(false)} />}
      <div className={`${open ? 'block' : 'hidden'} md:block`}>{nav}</div>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#e7ebf2] bg-white px-4 md:px-7">
          <button className="md:hidden" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
          <div className="hidden items-center gap-2 rounded-md border border-[#e4e8ef] bg-[#fafbfc] px-3 py-2 text-sm text-[#8a95a7] md:flex md:w-72">
            Search workspace
          </div>
          <button className="flex items-center gap-2 text-sm">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e9effd] text-xs font-bold text-[#3158c7]">{initials}</div>
            <span className="hidden font-semibold text-[#3d4a60] sm:block">{displayName}</span>
            <ChevronDown className="h-4 w-4 text-[#8a95a7]" />
          </button>
        </header>
        <main className="mx-auto max-w-[1440px] p-4 md:p-7"><Outlet context={{
          currentUser,
          updateCurrentUser: (profile: Pick<CurrentUser, 'name' | 'email'>) => setCurrentUser(user => user ? { ...user, ...profile } : user),
        }} /></main>
      </div>
    </div>
  )
}
