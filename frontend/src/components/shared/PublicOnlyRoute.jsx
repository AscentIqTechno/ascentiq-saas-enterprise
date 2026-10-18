import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function PublicOnlyRoute({ children }) {
  const { isAuthenticated, user, bootstrapped } = useSelector((s) => s.auth);

  // Wait for auth bootstrap
  if (!bootstrapped) return children;

  // Logged in → redirect to their portal
  if (isAuthenticated && user) {
    const dest = user.platformRole === 'ascentiq_master' ? '/admin' : '/dashboard';
    return <Navigate to={dest} replace />;
  }

  return children;
}
