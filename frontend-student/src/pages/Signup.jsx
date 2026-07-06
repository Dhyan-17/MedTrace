import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signup } from '../utils/studentRegistry';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { ClipboardList, Eye, EyeOff } from 'lucide-react';

export default function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [degree, setDegree] = useState('mbbs');
  const [enrolledSemester, setEnrolledSemester] = useState(7);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const profile = signup({
        name,
        email,
        password,
        degree,
        enrolledSemester,
      });
      login(profile);
      showToast('Account created successfully!');
      navigate('/');
      window.location.reload();
    } catch (err) {
      setError(err.message || 'Signup failed.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-gray-50 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-teal-500 rounded-2xl shadow-lg mb-4">
            <ClipboardList size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Create your account</h1>
          <p className="text-sm text-gray-500 mt-1">CaseLog AI — Student Portal</p>
        </div>

        {/* Form Card */}
        <div className="card shadow-card-hover bg-surface border border-border p-6 rounded-xl">
          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-danger-bg border border-danger/25 text-xs font-semibold text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSignupSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="label" htmlFor="signup-name">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                className="input"
                placeholder="Dhyan Patel"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {name.trim().length >= 2 && (
                <p className="mt-1 text-[11px] text-brand">
                  You will appear as: <strong>Dr. {name}</strong>
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="label" htmlFor="signup-email">
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                required
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Password */}
            <div>
              <label className="label" htmlFor="signup-password">
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Min. 8 characters"
                  className="input pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="label" htmlFor="signup-confirm">
                Confirm Password
              </label>
              <input
                id="signup-confirm"
                type="password"
                required
                placeholder="Re-enter password"
                className="input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            {/* Degree Select */}
            <div>
              <label className="label" htmlFor="signup-degree">
                Degree Program
              </label>
              <select
                id="signup-degree"
                className="input"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
              >
                <option value="mbbs">MBBS</option>
                <option value="bams">BAMS</option>
                <option value="bhms">BHMS</option>
              </select>
            </div>

            {/* Enrolled Semester Checkbox / Radio buttons */}
            <div>
              <label className="label">Enrolled Semester</label>
              <div className="grid grid-cols-3 gap-2">
                {[7, 8, 9].map((sem) => (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => setEnrolledSemester(sem)}
                    className={`py-2 rounded-lg border text-sm font-semibold transition-all ${
                      enrolledSemester === sem
                        ? 'border-brand bg-brand-bg text-brand'
                        : 'border-border text-text-secondary hover:border-gray-300'
                    }`}
                  >
                    Sem {sem}
                    {sem === 9 && <span className="block text-[10px] font-normal opacity-60">Exam-gated</span>}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[10px] text-text-secondary leading-relaxed bg-paper px-3 py-2 rounded border border-border/40">
                {enrolledSemester === 9
                  ? 'Semester 9 entry requires passing exams to unlock semesters 8 & 9'
                  : `Semesters 1 to ${enrolledSemester} will be unlocked immediately.`}
              </p>
            </div>

            <button type="submit" className="btn-primary w-full mt-2 py-2.5">
              Create Account
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-text-secondary">
            Already have an account?{' '}
            <Link to="/login" className="text-brand font-medium hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
