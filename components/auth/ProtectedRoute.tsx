// Conflux Platform — Protected Route Guard for RBAC

import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../lib/authContext';
import type { UserRole } from '../../types/business';
import { ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles = ['ADMIN']
}) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Enforce role-based access control (RBAC)
  if (allowedRoles && allowedRoles.length > 0 && (!user.role || !allowedRoles.includes(user.role))) {
    return (
      <div className="min-h-screen bg-[#f8fafc] font-inter flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-[0_12px_36px_rgba(15,23,42,0.06)] p-8 text-center space-y-5">
          <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto border border-rose-200/80">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-slate-950">Access Restricted</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              You are signed in as <span className="font-semibold text-slate-900">{user.email}</span> with role{' '}
              <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 font-mono text-[11px] font-semibold">
                {user.role}
              </span>
              , which is not authorized for this portal.
            </p>
            <p className="text-xs text-slate-500">
              Required privilege: <span className="font-mono font-semibold text-slate-700">{allowedRoles.join(' or ')}</span>
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
            <Link
              to="/"
              className="px-5 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-semibold rounded-full transition-colors"
            >
              Return Home
            </Link>
            <Link
              to="/auth"
              className="px-5 py-2.5 bg-slate-950 hover:bg-blue-700 text-white text-xs font-semibold rounded-full transition-colors"
            >
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
