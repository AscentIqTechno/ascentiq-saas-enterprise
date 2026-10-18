import { Navigate } from 'react-router-dom';
import { useHrmsAuth } from '../../context/HrmsAuthContext.jsx';
import Spinner from '../shared/Spinner.jsx';

export default function HrmsPublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useHrmsAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/apps/hrms/dashboard" replace />;
  }

  return children;
}
