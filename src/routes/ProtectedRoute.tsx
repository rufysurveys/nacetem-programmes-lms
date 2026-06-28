import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Alert } from '../components/ui/Alert';
import { LoadingState } from '../components/ui/LoadingState';
import { useAuth } from '../hooks/useAuth';
import { getRoleHome, isAdminRole } from '../lib/auth/roles';
import type { UserRole } from '../types/auth';

type ProtectedRouteProps = {
  children: ReactNode;
  allowedRoles?: UserRole[];
};

function canAccess(role: UserRole | null | undefined, allowedRoles?: UserRole[]) {
  if (!allowedRoles) {
    return Boolean(role);
  }

  if (allowedRoles.includes('admin') && isAdminRole(role)) {
    return true;
  }

  return role ? allowedRoles.includes(role) : false;
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { error, isAuthenticated, loading, profile } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingState title="Checking access" description="Verifying your role and session." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!profile) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Alert tone="error">
          {error ?? 'Your account profile could not be loaded. Please contact an administrator.'}
        </Alert>
      </section>
    );
  }

  if (!canAccess(profile?.role, allowedRoles)) {
    return <Navigate to={getRoleHome(profile?.role)} replace />;
  }

  return children;
}
