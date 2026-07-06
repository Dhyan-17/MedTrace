import { NavLink, Outlet } from 'react-router-dom'
import { User, GraduationCap, FileText, Lock } from 'lucide-react'

const profileLinks = [
  { to: '/profile/personal-info', label: 'Personal Info', icon: User },
  { to: '/profile/academic-details', label: 'Academic Details', icon: GraduationCap },
  { to: '/profile/documents', label: 'Documents', icon: FileText },
  { to: '/profile/security', label: 'Security', icon: Lock },
]

export default function ProfileLayout() {
  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8">
      <h1 className="page-title mb-6">Profile</h1>
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar nav */}
        <div className="md:w-56 shrink-0">
          <nav className="card p-2">
            {profileLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive ? 'bg-teal-50 text-teal-600' : 'text-gray-600 hover:bg-gray-50'
                  }`
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
