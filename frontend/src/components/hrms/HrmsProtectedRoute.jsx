import { Navigate, useLocation, useParams } from 'react-router-dom';
import { useHrmsAuth } from '../../context/HrmsAuthContext.jsx';
import Spinner from '../shared/Spinner.jsx';
export default function HrmsProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useHrmsAuth();
  const location = useLocation();
  const { tenantSlug, appSlug = 'ascentiq-hrms' } = useParams();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  if (!isAuthenticated) {
    const loginPath = `/apps/${tenantSlug}/${appSlug}/login`;
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }
  return children;
}
