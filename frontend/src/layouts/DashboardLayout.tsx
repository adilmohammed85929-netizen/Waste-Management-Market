import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Recycle,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  Store,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationBell } from '../components/NotificationBell';

export interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface DashboardLayoutProps {
  title: string;
  subtitle: string;
  items: SidebarItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  subtitle,
  items,
  activeTab,
  onTabChange,
  children,
}) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const roleLabel =
    user?.role === 'recycling_company'
      ? 'Recycling Company'
      : user?.role === 'collector'
      ? 'Waste Collector'
      : user?.role === 'admin'
      ? 'Community Admin'
      : 'Resident Seller';

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-emerald-100 w-64">
      <div>
        <div className="flex items-center justify-between px-5 py-5 border-b border-emerald-100">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#198754] text-white">
              <Recycle className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold text-[#14532D]">
                EcoCycle
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#198754]">
                {roleLabel}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3.5 space-y-1">
          {items.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#198754] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-[#DCFCE7]/60 hover:text-[#14532D]'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active
                        ? 'bg-white text-[#14532D]'
                        : 'bg-[#DCFCE7] text-[#14532D]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-3.5 pt-4 mt-2 border-t border-slate-100 space-y-1">
          <Link
            to="/marketplace"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-[#DCFCE7]/60 hover:text-[#14532D]"
          >
            <Store className="h-4 w-4" />
            Public Marketplace
          </Link>
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-[#DCFCE7]/60 hover:text-[#14532D]"
          >
            <Home className="h-4 w-4" />
            Home Page
          </Link>
        </div>
      </div>

      <div className="p-4 border-t border-emerald-100 bg-[#F8FAFC]">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DCFCE7] text-[#14532D] font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#1F2937] truncate">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {user?.address?.area || 'Bengaluru'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            to="/profile"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#198754]"
          >
            <UserIcon className="h-3.5 w-3.5" />
            Profile
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-emerald-100 px-4 py-3.5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl p-2 text-slate-600 hover:bg-[#DCFCE7]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-[#1F2937] truncate">
                {title}
              </h1>
              <p className="text-xs text-slate-500 truncate">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user?.isDemo && (
              <span className="hidden sm:inline-flex items-center rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#14532D]">
                Demo Account
              </span>
            )}
            <NotificationBell />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
