import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import StudentLayout from './layouts/StudentLayout';
import Dashboard from './pages/Dashboard';
import Cases from './pages/Cases';
import Books from './pages/Books';
import Analytics from './pages/Analytics';
import Progress from './pages/Progress';
import Community from './pages/Community';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StudentDataProvider } from './context/StudentDataContext';
import { ToastProvider } from './components/ui/Toast';

// Protected route layout wrapper for authenticated students
function ProtectedLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-4 border-ink/20 border-t-ink rounded-full animate-spin" />
        <span className="text-sm text-text-secondary font-medium">Verifying access...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <StudentLayout />;
}

// Redirects logged-in students away from public login/signup pages
function PublicRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <StudentDataProvider>
            <Routes>
              {/* Public Auth Routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicRoute>
                    <Signup />
                  </PublicRoute>
                }
              />

              {/* Protected Student Portal Routes */}
              <Route element={<ProtectedLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/cases" element={<Cases />} />
                <Route path="/books" element={<Books />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/progress" element={<Progress />} />
                <Route path="/community" element={<Community />} />
              </Route>

              {/* Redirect catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </StudentDataProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
