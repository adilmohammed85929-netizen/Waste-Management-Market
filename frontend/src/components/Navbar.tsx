import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Recycle,
  Menu,
  X,
  LayoutDashboard,
  User as UserIcon,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationBell } from './NotificationBell';
import { getDashboardPath } from './ProtectedRoute';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap text-sm font-medium transition-colors px-3 py-2 rounded-lg ${
      isActive
        ? 'text-[#14532D] bg-[#DCFCE7] font-semibold'
        : 'text-slate-600 hover:text-[#198754] hover:bg-emerald-50/60'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#198754] text-white shadow-sm group-hover:bg-[#14532D] transition">
            <Recycle className="h-6 w-6" />
          </div>
          <div>
            <span className="font-display text-xl font-extrabold tracking-tight text-[#14532D]">
              EcoCycle
            </span>
            <p className="hidden sm:block text-[11px] font-medium text-slate-500 -mt-0.5">
              Bengaluru Recycling Network
            </p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/marketplace" className={navLinkClass}>
            Marketplace
          </NavLink>
          <NavLink to="/how-it-works" className={navLinkClass}>
            How It Works
          </NavLink>
          <NavLink to="/community" className={navLinkClass}>
            Impact & Leaderboard
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <NotificationBell />
              <Link
                to={getDashboardPath(user.role)}
                className="btn-secondary !px-3.5 !py-2"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-[#1F2937] hover:border-[#198754]"
              >
                <UserIcon className="h-4 w-4 text-[#198754]" />
                <span className="max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/admin-login"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-500 hover:text-[#14532D]"
                title="Protected Admin Access"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
              <Link to="/login" className="btn-outline !py-2">
                Log In
              </Link>
              <Link to="/register" className="btn-primary !py-2">
                Join EcoCycle
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="lg:hidden rounded-xl p-2 text-slate-600 hover:bg-emerald-50"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-emerald-100 bg-white px-4 py-4 space-y-2 animate-fade-up">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#DCFCE7]"
          >
            Home
          </NavLink>
          <NavLink
            to="/marketplace"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#DCFCE7]"
          >
            Marketplace
          </NavLink>
          <NavLink
            to="/how-it-works"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#DCFCE7]"
          >
            How It Works
          </NavLink>
          <NavLink
            to="/community"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#DCFCE7]"
          >
            Impact & Leaderboard
          </NavLink>
          <NavLink
            to="/about"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#DCFCE7]"
          >
            About Us
          </NavLink>
          <NavLink
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#DCFCE7]"
          >
            Contact
          </NavLink>
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={getDashboardPath(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Go to Dashboard
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline w-full"
                >
                  My Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-outline w-full !text-red-600 !border-red-200"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline w-full"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Get Started
                </Link>
                <Link
                  to="/admin-login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center text-xs font-semibold text-slate-500 py-1"
                >
                  Administrator Login
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
