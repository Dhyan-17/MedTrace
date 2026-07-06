import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login as registryLogin } from '../utils/studentRegistry';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { ClipboardList, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      const profile = registryLogin({ email, password });
      login(profile);
      showToast('Welcome back!');
      navigate('/');
      window.location.reload();
    } catch (err) {
      setError(err.message || 'Login failed. Please verify credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-teal-500 rounded-2xl shadow-lg mb-4">
            <ClipboardList size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">CaseLog AI</h1>
          <p className="text-sm text-gray-500 mt-1">Student Portal</p>
        </div>

        {/* Form Card */}
        <div className="card shadow-card-hover bg-surface border border-border p-6 rounded-xl">
          <h2 className="text-lg font-bold text-gray-800 mb-6">Welcome back</h2>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-danger-bg border border-danger/25 text-xs font-semibold text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="label" htmlFor="login-email">
                Email address
              </label>
              <input
                id="login-email"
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
              <label className="label" htmlFor="login-password">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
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

            <button type="submit" className="btn-primary w-full mt-2 py-2.5">
              Log In
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-text-secondary">
            Don't have an account?{' '}
            <Link to="/signup" className="text-brand font-medium hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
