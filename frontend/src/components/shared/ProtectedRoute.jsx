import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Spinner from './Spinner.jsx';

/**
 * Portal-aware route guard.
 *
 * - portal="admin"     → only ascentiq_master
 * - portal="user"      → only platformRole === 'user'  (masters get redirected to /admin)
 * - portal="any"       → any authenticated user (for shared routes)
 */
export default function ProtectedRoute({ children, portal = 'any' }) {
  const location = useLocation();
  const { isAuthenticated, user, bootstrapped } = useSelector((s) => s.auth);

  // Wait for auth bootstrap
  if (!bootstrapped) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-alt">
        <Spinner size="lg" />
      </div>
    );
  }

  // Not logged in at all
  if (!isAuthenticated || !user) {
    const loginPath = portal === 'admin' ? '/admin/login' : '/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  const isMaster = user.platformRole === 'ascentiq_master';

  // ── Admin portal ──
  if (portal === 'admin' && !isMaster) {
    // Regular user tried to hit /admin → send them to their dashboard
    return <Navigate to="/dashboard" replace />;
  }

  // ── User portal ──
  if (portal === 'user' && isMaster) {
    // Master tried to hit /dashboard → send them to admin
    return <Navigate to="/admin" replace />;
  }

  return children;
}
