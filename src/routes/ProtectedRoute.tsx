import {Navigate, Outlet} from 'react-router-dom';
import {useAuth} from '../hooks/useAuth';
import type {SecurityDomain} from '../types/cyber';

interface ProtectedRouteProps {
  requireSuperAdmin?: boolean;
  requiredDomain?: SecurityDomain;
}

export default function ProtectedRoute({
  requireSuperAdmin = false,
  requiredDomain,
}: ProtectedRouteProps) {
  const {isAuthenticated, canAccessDomain, canAccessMainDashboard} = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireSuperAdmin && !canAccessMainDashboard()) {
    return <Navigate to="/access-denied" replace />;
  }

  if (requiredDomain && !canAccessDomain(requiredDomain)) {
    return <Navigate to="/access-denied" replace />;
  }

  return <Outlet />;
}
