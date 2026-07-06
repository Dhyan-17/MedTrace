import React, { useState, useRef, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileStack,
  BookOpen,
  BarChart3,
  Target,
  Users,
  Search,
  Bell,
  HelpCircle,
  User,
  Settings,
  LogOut,
  ChevronDown,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import GlobalSearch from '../components/ui/GlobalSearch';
import Badge from '../components/ui/Badge';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Cases', path: '/cases', icon: FileStack },
  { label: 'Books', path: '/books', icon: BookOpen },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Progress', path: '/progress', icon: Target },
  { label: 'Community', path: '/community', icon: Users },
];

function getInitials(name) {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}export default function StudentLayout() {
  const { student } = useAuth();

  return (
    <div className="min-h-screen bg-paper flex flex-col font-sans">
      {/* Top Header Navbar */}
      <header className="sticky top-0 z-40 bg-surface border-b border-border shadow-sm">
        <div className="flex items-center justify-between px-6 h-16 w-full mx-auto max-w-7xl">
          {/* Logo */}
          <div className="flex items-center gap-2 text-brand">
            <div className="p-1.5 rounded-lg bg-brand text-white">
              <GraduationCap size={18} />
            </div>
            <span className="font-medium text-sm tracking-tight text-ink">CaseLog AI</span>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 h-full">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-2 h-16 border-b-2 px-1 text-sm font-medium transition-all ${
                      isActive
                        ? 'border-brand text-brand font-medium'
                        : 'border-transparent text-text-secondary hover:text-brand'
                    }`
                  }
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Actions panel */}
          <div className="flex items-center gap-2">
            {/* Profile Dropdown */}
            <ProfileDropdown student={student} />
          </div>
        </div>
      </header>

      {/* Centered Main outlet container */}
      <main className="flex-1 w-full mx-auto max-w-7xl px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}
/* ============================================================================
   HelpButton Component
   ============================================================================ */
function HelpButton() {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen((o) => !o)}
        className="p-2 text-text-secondary hover:text-brand hover:bg-paper rounded-md transition-colors"
        aria-label="Help"
      >
        <HelpCircle size={18} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-md bg-surface border border-border shadow-lg z-50 py-1.5 origin-top-right">
          <div className="px-3 py-1 text-[11px] font-medium text-text-muted uppercase tracking-wider">
            Help & Documentation
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="w-full text-left px-3 py-2 text-xs text-text-secondary hover:bg-paper hover:text-ink transition-colors block"
          >
            Documentation (stub)
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="w-full text-left px-3 py-2 text-xs text-text-secondary hover:bg-paper hover:text-ink transition-colors block"
          >
            Contact Support (stub)
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   NotificationBell Component
   ============================================================================ */
function NotificationBell({ count }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen((o) => !o)}
        className="relative p-2 text-text-secondary hover:text-brand hover:bg-paper rounded-md transition-colors"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {count > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand rounded-full" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 rounded-md bg-surface border border-border shadow-lg z-50 py-1 origin-top-right">
          <div className="px-4 py-2 border-b border-border font-medium text-xs text-ink bg-paper/50">
            Notifications
          </div>
          <div className="max-h-60 overflow-y-auto divide-y divide-border/40 text-left">
            <div className="px-4 py-2.5 text-xs text-text-secondary hover:bg-paper/40">
              <p className="font-medium text-ink">Welcome to CaseLog AI</p>
              <p className="text-[10px] text-text-muted mt-0.5">Start logging cases to track your clinical semesters progress.</p>
            </div>
            <div className="px-4 py-2.5 text-xs text-text-secondary hover:bg-paper/40">
              <p className="font-medium text-ink">New Study Resource uploaded</p>
              <p className="text-[10px] text-text-muted mt-0.5">Clinical practice guidelines has been added for MBBS Sem 7.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   ProfileDropdown Component
   ============================================================================ */
function ProfileDropdown({ student }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { logout } = useAuth();

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    showToast('Logged out');
    navigate('/login');
    window.location.reload();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen((o) => !o)}
        className="flex items-center gap-2 hover:bg-paper rounded-md px-2 py-1.5 transition-colors"
      >
        <div className="w-8 h-8 rounded-full bg-brand-bg text-brand flex items-center justify-center text-xs font-medium">
          {getInitials(student.name)}
        </div>
        <ChevronDown size={14} className="text-text-muted" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-surface border border-border rounded-xl shadow-lg z-50 p-2 text-left animate-slide-in">
          {/* Header */}
          <div className="px-3 py-2.5 border-b border-border mb-1 space-y-1">
            <p className="text-sm font-medium text-ink leading-none">{student.name}</p>
            <p className="text-xs text-text-secondary leading-normal">{student.email}</p>
            <div className="flex items-center gap-1.5 pt-1">
              <Badge tone="brand" label={student.degree.toUpperCase()} />
              <span className="text-xs text-text-muted">Semester {student.currentSemester}</span>
            </div>
          </div>

          {/* Options */}
          <button
            onClick={() => {
              setIsOpen(false);
              showToast('Profile view coming soon');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-text-secondary hover:bg-paper hover:text-ink rounded-md transition-colors text-left"
          >
            <User size={14} className="text-text-muted" /> View Profile
          </button>
          
          <button
            onClick={() => {
              setIsOpen(false);
              showToast('Settings coming soon');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-text-secondary hover:bg-paper hover:text-ink rounded-md transition-colors text-left"
          >
            <Settings size={14} className="text-text-muted" /> Settings
          </button>

          <div className="border-t border-border my-1" />

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-warning hover:bg-warning-bg/45 rounded-md transition-colors text-left"
          >
            <LogOut size={14} className="text-warning" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
