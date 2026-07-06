import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Sliders, Users, Bell, ArrowRight, ShieldAlert, Trash2, Plus, LogOut } from 'lucide-react';
import Badge from '../components/ui/Badge';
import InfoRow from '../components/ui/InfoRow';
import FormField from '../components/ui/FormField';
import ToggleRow from '../components/ui/ToggleRow';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import InviteAdminModal from '../components/settings/InviteAdminModal';
import { mockAdminTeam } from '../mock/mockAdminTeam';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatDate';

const SETTINGS_SECTIONS = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'platform', label: 'Platform Configuration', icon: Sliders },
  { key: 'team', label: 'Admin Team', icon: Users },
  { key: 'notifications', label: 'Notifications', icon: Bell },
];

export default function Settings() {
  const [activeSection, setActiveSection] = useState('profile');
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    showToast('Logged out');
    console.log('Logout completed');
    navigate('/login');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-xl font-medium text-ink">Settings</h1>
        <p className="text-sm text-text-secondary mt-1">
          Configure admin profiles, global platform preferences, team permissions, and alerts.
        </p>
      </div>

      {/* Vertical Navigation & Form Content Layout */}
      <div className="flex flex-col md:flex-row gap-6 items-start">
        
        {/* Left Vertical Sub-Navigation */}
        <div className="w-full md:w-52 flex-shrink-0 bg-surface border border-border rounded-xl p-3 shadow-sm">
          <nav className="space-y-1">
            {SETTINGS_SECTIONS.map((section) => {
              const isActive = activeSection === section.key;
              const Icon = section.icon;
              return (
                <button
                  key={section.key}
                  onClick={() => setActiveSection(section.key)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center gap-2.5 transition-colors ${
                    isActive
                      ? 'bg-paper text-ink font-semibold'
                      : 'text-text-secondary hover:bg-paper/60 hover:text-ink'
                  }`}
                >
                  <Icon size={16} className={isActive ? 'text-ink' : 'text-text-muted'} />
                  <span>{section.label}</span>
                </button>
              );
            })}

            {/* Direct logout button divided by a border */}
            <div className="border-t border-border mt-2 pt-2">
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-md text-sm flex items-center gap-2.5 transition-colors text-warning hover:bg-warning-bg/40 font-medium"
              >
                <LogOut size={16} className="text-warning" />
                <span>Log out</span>
              </button>
            </div>
          </nav>
        </div>

        {/* Right Section Content Area */}
        <div className="flex-1 min-w-0 w-full">
          {activeSection === 'profile' && <ProfileSection />}
          {activeSection === 'platform' && <PlatformConfigSection />}
          {activeSection === 'team' && <AdminTeamSection />}
          {activeSection === 'notifications' && <NotificationsSection />}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   Profile Section Component
   ============================================================================ */
function ProfileSection() {
  const { showToast } = useToast();
  const [adminProfile, setAdminProfile] = useState({
    name: 'Dr. Admin',
    email: 'admin@caselogai.com',
    role: 'Super Admin',
  });

  const handleSave = (e) => {
    e.preventDefault();
    showToast('Profile settings saved');
    console.log('Saved profile:', adminProfile);
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5 max-w-xl shadow-sm">
      <p className="text-sm font-semibold text-ink mb-4 border-b border-border/40 pb-2">Profile Details</p>
      
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-full bg-mbbs-bg text-mbbs flex items-center justify-center text-lg font-bold">
          DP
        </div>
        <button
          onClick={() => showToast('Photo uploads are coming soon')}
          className="text-xs font-semibold text-text-secondary border border-border rounded-md px-3 py-1.5 hover:bg-paper transition-colors"
        >
          Change Photo
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <FormField
          label="Full Name"
          value={adminProfile.name}
          onChange={(e) => setAdminProfile({ ...adminProfile, name: e.target.value })}
        />
        <FormField
          label="Email Address"
          value={adminProfile.email}
          onChange={(e) => setAdminProfile({ ...adminProfile, email: e.target.value })}
          type="email"
        />
        <FormField
          label="Access Role"
          value={adminProfile.role}
          disabled
        />

        <div className="border-t border-border mt-6 pt-4 flex justify-end">
          <button
            type="submit"
            className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft transition-colors"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

/* ============================================================================
   Platform Configuration Section Component
   ============================================================================ */
function PlatformConfigSection() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [selfSignup, setSelfSignup] = useState(true);
  const [emailVerify, setEmailVerify] = useState(true);
  const [maintenance, setMaintenance] = useState(false);

  return (
    <div className="space-y-4 max-w-2xl">
      
      {/* Supported Degrees (Read Only) */}
      <div className="bg-surface border border-border rounded-xl p-5 shadow-sm">
        <p className="text-sm font-semibold text-ink mb-3">Supported Degrees</p>
        <div className="flex gap-2">
          <Badge tone="mbbs" label="MBBS" />
          <Badge tone="bams" label="BAMS" />
          <Badge tone="bhms" label="BHMS" />
        </div>
        <p className="text-xs text-text-muted mt-3 leading-relaxed">
          Degree programs are fixed at the system database level and cannot be modified here. Contact the engineering team to map new clinical courses.
        </p>
      </div>

      {/* Unlock Rules Summary (Read Only) */}
      <div className="bg-surface border border-border rounded-xl p-5 shadow-sm">
        <p className="text-sm font-semibold text-ink mb-3">Semester Unlock Rules Summary</p>
        <div className="space-y-1 divide-y divide-border/40">
          <InfoRow label="Semester 7 → Semester 8" value="Auto-unlock after 6 months" />
          <InfoRow label="Semester 8 → Semester 9" value="Exam-gated, 15 day cooldown" />
        </div>
        <button
          className="text-xs font-semibold text-mbbs mt-3 inline-flex items-center gap-1 hover:underline transition-all"
          onClick={() => navigate('/semester-unlock')}
        >
          Manage rules & cooldowns <ArrowRight size={14} />
        </button>
      </div>

      {/* Platform Preferences */}
      <div className="bg-surface border border-border rounded-xl p-5 shadow-sm">
        <p className="text-sm font-semibold text-ink mb-3">Platform Preferences</p>
        <div className="space-y-1">
          <ToggleRow
            label="Enable student self-signup"
            description="Allows student registration requests directly without pre-authorization rosters."
            checked={selfSignup}
            onChange={(val) => {
              setSelfSignup(val);
              showToast(val ? 'Student self-signup enabled' : 'Student self-signup disabled');
            }}
          />
          <ToggleRow
            label="Require email verification"
            description="Enforces mandatory OTP email validation triggers before account access activation."
            checked={emailVerify}
            onChange={(val) => {
              setEmailVerify(val);
              showToast(val ? 'Mandatory email verification active' : 'Email verification requirement cleared');
            }}
          />
          <ToggleRow
            label="Maintenance mode"
            description="Temporarily restricts access to student consoles during backend database upgrades."
            checked={maintenance}
            onChange={(val) => {
              setMaintenance(val);
              showToast(val ? 'Maintenance mode active' : 'Maintenance mode inactive', 'error');
            }}
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   Admin Team Section Component
   ============================================================================ */
function AdminTeamSection() {
  const { showToast } = useToast();
  const [teamList, setTeamList] = useState(mockAdminTeam);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmDeleteAdmin, setConfirmDeleteAdmin] = useState(null);

  const handleAddAdmin = (newAdmin) => {
    setTeamList((prev) => [...prev, newAdmin]);
  };

  const handleRemoveAdminConfirm = () => {
    if (!confirmDeleteAdmin) return;
    const { id, name } = confirmDeleteAdmin;

    setTeamList((prev) => prev.filter((a) => a.id !== id));
    showToast(`Removed ${name} from admin list`, 'error');
    setConfirmDeleteAdmin(null);
  };

  const columns = [
    {
      key: 'name',
      label: 'Name',
      width: '25%',
      render: (row) => <span className="font-medium text-ink">{row.name}</span>,
    },
    {
      key: 'email',
      label: 'Email Address',
      width: '30%',
    },
    {
      key: 'role',
      label: 'Role',
      width: '20%',
      render: (row) => <Badge tone="neutral" label={row.role} />,
    },
    {
      key: 'lastActive',
      label: 'Last Active',
      width: '15%',
      render: (row) => <span>{row.lastActive === 'Never' ? 'Never' : formatDate(row.lastActive)}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink">Admin Roster Access Control</p>
        <button
          onClick={() => setInviteOpen(true)}
          className="rounded-md bg-ink px-3 py-2 text-sm font-medium text-white hover:bg-ink-soft transition-colors inline-flex items-center gap-1.5"
        >
          <Plus size={14} /> Invite Admin
        </button>
      </div>

      {/* Table */}
      <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
        <DataTable
          columns={columns}
          rows={teamList}
          emptyMessage="No administrators configured."
          rowActions={(row) => (
            <button
              onClick={() => setConfirmDeleteAdmin(row)}
              className="text-xs font-semibold text-warning hover:underline"
              disabled={row.email === 'admin@caselogai.com'} // Protect primary admin account
              style={{ opacity: row.email === 'admin@caselogai.com' ? 0.3 : 1 }}
            >
              Remove
            </button>
          )}
        />
      </div>

      {/* Invitation Modal */}
      <InviteAdminModal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={handleAddAdmin}
      />

      {/* Deletion Confirmation Modal */}
      <Modal
        isOpen={!!confirmDeleteAdmin}
        onClose={() => setConfirmDeleteAdmin(null)}
        title="Confirm Remove Administrator"
        footer={
          <>
            <button
              onClick={() => setConfirmDeleteAdmin(null)}
              className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-paper hover:text-ink transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleRemoveAdminConfirm}
              className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft transition-colors"
            >
              Remove Admin
            </button>
          </>
        }
      >
        {confirmDeleteAdmin && (
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-warning-bg rounded-lg border border-warning/20">
              <ShieldAlert className="text-warning shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-sm font-semibold text-warning">Destructive Administrative Action</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  Revoking roster access immediately locks out this user from the platform dashboard console.
                </p>
              </div>
            </div>
            <p className="text-sm text-ink leading-relaxed">
              Are you sure you want to remove administrator <strong>{confirmDeleteAdmin.name}</strong> ({confirmDeleteAdmin.email})?
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ============================================================================
   Notifications Section Component
   ============================================================================ */
function NotificationsSection() {
  const { showToast } = useToast();
  const [alerts, setAlerts] = useState({
    unlocks: true,
    cooldowns: true,
    submissions: false,
    digest: true,
  });

  return (
    <div className="bg-surface border border-border rounded-xl p-5 max-w-xl shadow-sm">
      <p className="text-sm font-semibold text-ink mb-4 border-b border-border/40 pb-2">
        Admin Alert Preferences
      </p>
      
      <div className="space-y-1">
        <ToggleRow
          label="Semester unlocks"
          description="Notify me when a student successfully progresses and unlocks a new semester."
          checked={alerts.unlocks}
          onChange={(val) => {
            setAlerts({ ...alerts, unlocks: val });
            showToast(val ? 'Semester unlock alerts active' : 'Semester unlock alerts silenced');
          }}
        />
        <ToggleRow
          label="Cooldown completions"
          description="Notify me immediately when a student's cooldown timer expires."
          checked={alerts.cooldowns}
          onChange={(val) => {
            setAlerts({ ...alerts, cooldowns: val });
            showToast(val ? 'Cooldown alerts active' : 'Cooldown alerts silenced');
          }}
        />
        <ToggleRow
          label="New case log submissions"
          description="Notify me whenever a new student logs a case for validation reviews."
          checked={alerts.submissions}
          onChange={(val) => {
            setAlerts({ ...alerts, submissions: val });
            showToast(val ? 'Case submission alerts active' : 'Case submission alerts silenced');
          }}
        />
        <ToggleRow
          label="Weekly summary email"
          description="Send a automated platform health statistics digest email every Monday."
          checked={alerts.digest}
          onChange={(val) => {
            setAlerts({ ...alerts, digest: val });
            showToast(val ? 'Weekly email digest subscribed' : 'Weekly email digest unsubscribed');
          }}
        />
      </div>
    </div>
  );
}
