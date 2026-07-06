import React, { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, Bell, LayoutDashboard, Users, BookOpen, Lock, BarChart3, Settings, LogOut, User } from 'lucide-react';
import { useToast } from '../components/ui/Toast';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Students', path: '/students', icon: Users },
  { label: 'Books & Resources', path: '/books', icon: BookOpen },
  { label: 'Semester Unlock', path: '/semester-unlock', icon: Lock },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings },
];

/* ============================================================================
   NotificationBell Component (reusable within AdminLayout Navbar)
   ============================================================================ */
function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const bellRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (bellRef.current && !bellRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={bellRef}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative p-2 text-text-secondary hover:text-ink hover:bg-paper rounded-md transition-colors"
        aria-label="Notifications"
      >
        <Bell size={18} />
        <span className="absolute top-1 right-1 w-2 h-2 bg-warning rounded-full" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 rounded-md bg-surface border border-border shadow-lg z-50 py-1 origin-top-right">
          <div className="px-4 py-2 border-b border-border font-medium text-xs text-ink bg-paper/50">
            Notifications
          </div>
          <div className="max-h-60 overflow-y-auto divide-y divide-border/40">
            <div className="px-4 py-2.5 text-xs text-text-secondary hover:bg-paper/40">
              <p className="font-semibold text-ink">New Case Log submitted</p>
              <p className="text-[10px] text-text-muted mt-0.5">Dr. Student MBBS 1 submitted a case log for review.</p>
            </div>
            <div className="px-4 py-2.5 text-xs text-text-secondary hover:bg-paper/40">
              <p className="font-semibold text-ink">Cooldown ended</p>
              <p className="text-[10px] text-text-muted mt-0.5">MBBS-2023-0003 cooldown period has completed.</p>
            </div>
            <div className="px-4 py-2.5 text-xs text-text-secondary hover:bg-paper/40">
              <p className="font-semibold text-ink">Admin invited</p>
              <p className="text-[10px] text-text-muted mt-0.5">Super Admin invited Dr. Kavya Rao to join the team.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   ProfileDropdown Component (reusable within AdminLayout Navbar)
   ============================================================================ */
function ProfileDropdown({ navigate }) {
  return (
    <button
      onClick={() => navigate('/settings')}
      className="flex items-center gap-2 pl-2 pr-2 py-1 border-l border-border hover:bg-paper rounded-md transition-colors text-left cursor-pointer"
    >
      <div className="hidden sm:flex flex-col text-right">
        <span className="text-xs font-medium text-ink font-semibold">Dr. Admin</span>
        <span className="text-[10px] text-text-secondary font-normal">Super Admin</span>
      </div>
      <div className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center text-xs font-semibold shrink-0">
        DA
      </div>
    </button>
  );
}


export default function AdminLayout() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  return (
    <div className="min-h-screen bg-paper flex flex-col font-sans">
      <header className="sticky top-0 z-10 bg-surface border-b border-border">
        <div className="flex items-center justify-between px-6 h-16 max-w-[1400px] mx-auto w-full">
          {/* Logo & Wordmark */}
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-ink text-white">
              <ShieldCheck size={20} />
            </div>
            <div className="flex flex-col">
              <span className="font-medium text-sm leading-tight text-ink">CaseLog AI</span>
              <span className="text-[10px] text-text-secondary leading-none">Admin Panel</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-6 h-full">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-2 h-16 border-b-2 px-1 text-sm font-medium transition-all ${
                      isActive
                        ? 'border-ink text-ink font-medium'
                        : 'border-transparent text-text-secondary hover:text-ink'
                    }`
                  }
                >
                  <Icon size={16} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right cluster */}
          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <NotificationBell />

            {/* Profile trigger */}
            <ProfileDropdown navigate={navigate} />
          </div>
        </div>

        {/* Mobile Nav Header */}
        <div className="flex lg:hidden overflow-x-auto border-t border-border px-4 py-2 bg-surface gap-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 py-1 px-2.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-ink text-white'
                      : 'text-text-secondary hover:bg-paper hover:text-ink'
                  }`
                }
              >
                <Icon size={14} />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] mx-auto w-full px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}
