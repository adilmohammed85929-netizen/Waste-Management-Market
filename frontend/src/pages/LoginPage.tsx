import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Recycle,
  Mail,
  Lock,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getDashboardPath } from '../components/ProtectedRoute';
import { Navbar } from '../components/Navbar';

interface LoginPageProps {
  adminPortal?: boolean;
}

const DEMO_ACCOUNTS = [
  {
    label: 'Demo Resident',
    email: 'aarav.resident@ecocycle.in',
    password: 'Password@123',
    role: 'Resident',
  },
  {
    label: 'Demo Collector',
    email: 'rajesh.collector@ecocycle.in',
    password: 'Password@123',
    role: 'Collector',
  },
  {
    label: 'Recycling Co.',
    email: 'suresh.collector@ecocycle.in',
    password: 'Password@123',
    role: 'Company',
  },
  {
    label: 'Demo Admin',
    email: 'admin@ecocycle.in',
    password: 'Password@123',
    role: 'Admin',
  },
];

export const LoginPage: React.FC<LoginPageProps> = ({ adminPortal = false }) => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email.trim(), password, adminPortal);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="eco-card p-8 space-y-6">
            <div className="text-center space-y-2">
              <div
                className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-white ${
                  adminPortal ? 'bg-[#14532D]' : 'bg-[#198754]'
                }`}
              >
                {adminPortal ? (
                  <ShieldCheck className="h-6 w-6" />
                ) : (
                  <Recycle className="h-6 w-6" />
                )}
              </div>
              <h1 className="font-display text-2xl font-bold text-[#1F2937]">
                {adminPortal
                  ? 'Administrator Portal Login'
                  : 'Log In to EcoCycle'}
              </h1>
              <p className="text-sm text-slate-500">
                {adminPortal
                  ? 'Protected access for Bengaluru EcoCycle community administrators'
                  : 'Turn Your Waste Into Someone’s Resource.'}
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.in"
                    className="eco-input pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-[#198754] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="eco-input pl-10"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-3"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mb-2.5">
                <Sparkles className="h-3.5 w-3.5 text-[#198754]" />
                Quick Fill Demonstration Credentials:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.filter((acc) =>
                  adminPortal ? acc.role === 'Admin' : acc.role !== 'Admin'
                ).map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => fillDemo(acc.email, acc.password)}
                    className="rounded-xl border border-emerald-200 bg-[#DCFCE7]/40 px-3 py-2 text-left hover:bg-[#DCFCE7] transition"
                  >
                    <span className="block text-xs font-bold text-[#14532D]">
                      {acc.label}
                    </span>
                    <span className="block text-[10px] text-slate-600 truncate">
                      {acc.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {!adminPortal && (
              <p className="text-center text-sm text-slate-600">
                New to EcoCycle?{' '}
                <Link
                  to="/register"
                  className="font-bold text-[#198754] hover:underline"
                >
                  Create an account
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
