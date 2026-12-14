import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface Props {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function getDashboardPath(role?: UserRole): string {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'collector' || role === 'recycling_company')
    return '/dashboard/collector';
  return '/dashboard/resident';
}

export const ProtectedRoute: React.FC<Props> = ({
  children,
  allowedRoles,
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-[#DCFCE7] border-t-[#198754] animate-spin" />
          <p className="text-sm font-medium text-slate-600">
            Loading EcoCycle workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return <>{children}</>;
};
