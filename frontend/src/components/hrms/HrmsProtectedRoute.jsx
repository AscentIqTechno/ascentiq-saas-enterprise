import { Navigate, useLocation } from 'react-router-dom';
import { useHrmsAuth } from '../../context/HrmsAuthContext.jsx';
import Spinner from '../shared/Spinner.jsx';

export default function HrmsProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useHrmsAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/apps/hrms/login" state={{ from: location }} replace />;
  }

  return children;
}
