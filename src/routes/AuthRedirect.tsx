import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { getRoleHome } from '../lib/auth/roles';
import { useAuth } from '../hooks/useAuth';
import { LoadingState } from '../components/ui/LoadingState';

export function AuthRedirect({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading, profile } = useAuth();

  if (loading) {
    return <LoadingState title="Checking session" description="Preparing your account access." />;
  }

  if (isAuthenticated) {
    return <Navigate to={getRoleHome(profile?.role)} replace />;
  }

  return children;
}
