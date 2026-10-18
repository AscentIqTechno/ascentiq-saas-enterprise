import { useHrmsAuth } from '../../../context/HrmsAuthContext.jsx';
import { Link } from 'react-router-dom';
import { LogOut, Users } from 'lucide-react';

export default function HRMSDashboardPlaceholder() {
  const { user, tenant, logout } = useHrmsAuth();

  return (
    <div className="min-h-screen bg-background-alt">
      <header className="bg-background border-b border-theme-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
              <Users className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-bold text-theme-text text-sm">{tenant?.name || 'HRMS'}</div>
              <div className="text-[10px] text-theme-muted uppercase tracking-wider">HRMS Dashboard</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-theme-muted hover:text-red-600 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16 text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-3xl font-bold text-theme-text mb-2">Welcome, {user?.name}!</h1>
        <p className="text-theme-muted mb-2">Your HRMS organization "{tenant?.name}" is ready.</p>
        <p className="text-xs text-theme-muted mb-8">
          Full dashboard + employee management ships in the next batch.
        </p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition"
        >
          Back to AscentIQ
        </Link>
      </main>
    </div>
  );
}
