import { Navigate, useParams } from 'react-router-dom';
import { useHrmsAuth } from '../../context/HrmsAuthContext.jsx';
import Spinner from '../shared/Spinner.jsx';
export default function HrmsPublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useHrmsAuth();
  const { tenantSlug, appSlug = 'ascentiq-hrms' } = useParams();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  if (isAuthenticated) {
    const dashPath = `/apps/${tenantSlug}/${appSlug}/dashboard`;
    return <Navigate to={dashPath} replace />;
  }
  return children;
}
