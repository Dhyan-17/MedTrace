import React, { useState } from 'react';
import Modal from '../ui/Modal';
import FormField from '../ui/FormField';
import { useToast } from '../ui/Toast';

export default function InviteAdminModal({ isOpen, onClose, onInvite }) {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Admin');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !name.trim()) return;

    const newAdmin = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      role,
      lastActive: 'Never',
    };

    console.log('Invited admin:', newAdmin);
    onInvite(newAdmin);
    showToast(`Invitation sent to ${email}`);
    
    // Reset Form
    setEmail('');
    setName('');
    setRole('Admin');
    onClose();
  };

  const isFormInvalid = !email.trim() || !name.trim();

  const footer = (
    <>
      <button
        type="button"
        onClick={onClose}
        className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary hover:bg-paper hover:text-ink transition-colors"
      >
        Cancel
      </button>
      <button
        type="submit"
        form="invite-admin-form"
        disabled={isFormInvalid}
        className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink-soft disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Send Invitation
      </button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite Administrator" footer={footer}>
      <form id="invite-admin-form" onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <FormField
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        {/* Email Address */}
        <FormField
          label="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          required
        />

        {/* Role Select */}
        <div>
          <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
            Access Role
          </label>
          <select
            className="input appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:14px] bg-[right_12px_center] bg-no-repeat"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Super Admin">Super Admin</option>
            <option value="Admin">Admin</option>
            <option value="Editor">Editor</option>
          </select>
        </div>
      </form>
    </Modal>
  );
}
