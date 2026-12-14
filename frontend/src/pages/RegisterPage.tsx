import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Truck, Building2, Recycle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEMO_LOCATIONS, UserRole } from '../types';
import { getDashboardPath } from '../components/ProtectedRoute';
import { Navbar } from '../components/Navbar';

const ROLES: {
  id: Exclude<UserRole, 'admin'>;
  title: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'resident',
    title: 'Resident',
    desc: 'Sell household recyclables & earn ₹ + EcoPoints',
    icon: <Home className="h-5 w-5" />,
  },
  {
    id: 'collector',
    title: 'Collector',
    desc: 'Collect sorted waste directly from residents',
    icon: <Truck className="h-5 w-5" />,
  },
  {
    id: 'recycling_company',
    title: 'Recycling Company',
    desc: 'Source bulk recyclable materials at scale',
    icon: <Building2 className="h-5 w-5" />,
  },
];

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<Exclude<UserRole, 'admin'>>('resident');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('Whitefield');
  const [pincode, setPincode] = useState('560066');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^(\+91[\-\s]?)?[6-9]\d{9}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^\d{6}$/.test(pincode.trim())) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        role,
        companyName: companyName.trim(),
        address: {
          street: street.trim(),
          area,
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: pincode.trim(),
        },
      });
      showToast('Account created! Welcome to EcoCycle.', 'success');
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl eco-card p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#198754] text-white">
              <Recycle className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
              Create Your EcoCycle Account
            </h1>
            <p className="text-sm text-slate-500">
              Choose your role to join Bengaluru&apos;s community recycling marketplace
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Select Account Role
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {ROLES.map((item) => {
                  const selected = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRole(item.id)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        selected
                          ? 'border-[#198754] bg-[#DCFCE7]/50 ring-2 ring-[#198754]/25'
                          : 'border-slate-200 bg-white hover:border-emerald-300'
                      }`}
                    >
                      <div
                        className={`mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                          selected
                            ? 'bg-[#198754] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.icon}
                      </div>
                      <p className="text-sm font-bold text-[#1F2937]">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ananya Hegde"
                  className="eco-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.in"
                  className="eco-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Indian Mobile Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9845012345"
                  className="eco-input"
                  required
                />
              </div>
              {(role === 'collector' || role === 'recycling_company') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Organization / Hub Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. GreenRoute Recyclers"
                    className="eco-input"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Bengaluru Area / Locality
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="eco-input"
                >
                  {DEMO_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  PIN Code
                </label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="560066"
                  maxLength={6}
                  className="eco-input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Street / Apartment Address
              </label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Flat / House No., Street, Landmark"
                className="eco-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="eco-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="eco-input"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3"
            >
              {submitting ? 'Creating Account...' : 'Register & Continue'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#198754] hover:underline">
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
