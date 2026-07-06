import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, BookOpen, ClipboardList, BarChart2, Bell, ChevronDown, LogOut, User, Lock, FileText, GraduationCap, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useUnlockStatus } from '../api/hooks/useStudentApi'
import toast from 'react-hot-toast'

function SemesterChip() {
  const { currentSemester, unlockedSemesters } = useAuth()
  const { data: unlockStatus } = useUnlockStatus()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const isProgressing = currentSemester !== null && currentSemester < 9
  const chipColor = isProgressing ? 'bg-amber-50 text-amber-500 border-amber-200' : 'bg-teal-50 text-teal-500 border-teal-200'

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${chipColor} hover:shadow-sm`}
      >
        Sem {currentSemester}
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 card shadow-lg z-50 animate-slide-in">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Semester Access</p>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {Array.from({ length: 9 }, (_, i) => i + 1).map(sem => {
              const unlocked = unlockedSemesters?.includes(sem)
              return (
                <span
                  key={sem}
                  className={`text-xs px-2 py-1 rounded-full font-medium ${unlocked ? 'bg-teal-50 text-teal-600' : 'bg-gray-100 text-gray-400'}`}
                >
                  Sem {sem}
                </span>
              )
            })}
          </div>
          {unlockStatus?.nextUnlock?.daysRemaining !== null && (
            <div className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
              Next unlock in <strong>{unlockStatus?.nextUnlock?.daysRemaining} days</strong>
              {unlockStatus?.nextUnlock?.blockedByExam && ' (pending exam)'}
            </div>
          )}
          {currentSemester === 9 && (
            <div className="text-xs text-teal-600 bg-teal-50 rounded-lg px-3 py-2">
              ✓ All semesters unlocked
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/academics', label: 'Academics', icon: GraduationCap },
  { to: '/case-log', label: 'Case Log', icon: ClipboardList },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
    toast.success('Logged out successfully')
  }

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200 h-16 flex items-center px-4 md:px-6 gap-4">
      {/* Logo */}
      <Link to="/dashboard" className="flex items-center gap-2 font-bold text-teal-500 text-lg shrink-0">
        <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center">
          <ClipboardList size={18} className="text-white" />
        </div>
        <span className="hidden sm:block">CaseLog AI</span>
      </Link>

      {/* Desktop nav */}
      <div className="hidden md:flex items-center gap-1 flex-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-teal-50 text-teal-600'
                  : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 ml-auto">
        <SemesterChip />

        {/* Notification bell — TODO: connect to real notifications endpoint */}
        <button className="relative p-2 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-all">
          <Bell size={18} />
          {/* TODO: show real count from notifications API */}
          <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full" />
        </button>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-50 transition-all"
          >
            {user?.profile?.avatarUrl ? (
              <img src={user.profile.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white text-xs font-bold">
                {initials}
              </div>
            )}
            <ChevronDown size={14} className={`text-gray-400 hidden md:block transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 card shadow-lg z-50 animate-slide-in p-0 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-800 truncate">{user?.displayName || `Dr. ${user?.name}`}</p>
                <p className="text-xs text-gray-500 font-mono truncate">{user?.medId}</p>
              </div>
              {[
                { to: '/profile/personal-info', label: 'Personal Info', icon: User },
                { to: '/profile/academic-details', label: 'Academic Details', icon: GraduationCap },
                { to: '/profile/documents', label: 'Documents', icon: FileText },
                { to: '/profile/security', label: 'Security', icon: Lock },
              ].map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Icon size={15} className="text-gray-400" />
                  {label}
                </Link>
              ))}
              <div className="border-t border-gray-100 mt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-danger-500 hover:bg-danger-50 transition-colors"
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-50"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white border-b border-gray-200 shadow-lg md:hidden z-30 animate-slide-in">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-6 py-3.5 text-sm font-medium border-b border-gray-50 ${
                  isActive ? 'text-teal-600 bg-teal-50' : 'text-gray-600 hover:bg-gray-50'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </div>
      )}
    </nav>
  )
}
