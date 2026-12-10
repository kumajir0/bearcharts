import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { PageLoader } from './PageLoader';

// Sends visitors to the login page, then back to the page they wanted.
export default function ProtectedRoute() {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <PageLoader />;
  if (!user) return <Navigate to="/log-in" replace state={{ from: location }} />;
  return <Outlet />;
}
