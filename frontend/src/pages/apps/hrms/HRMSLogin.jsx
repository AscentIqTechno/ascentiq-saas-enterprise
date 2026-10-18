import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Users, Mail, Lock, AlertCircle } from 'lucide-react';
import HRMSAuthLayout from '../../../layouts/HRMSAuthLayout.jsx';
import { useHrmsAuth } from '../../../context/HrmsAuthContext.jsx';

export default function HRMSLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useHrmsAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.email || !form.password) {
      setError('Email and password required');
      return;
    }

    setLoading(true);
    try {
      await login(form.email, form.password);
      const from = location.state?.from?.pathname || '/apps/hrms/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <HRMSAuthLayout>
      <div className="max-w-md mx-auto py-12 px-6">
        <div className="bg-background rounded-2xl border border-theme-border p-8 shadow-sm">
          <div className="text-center mb-8">
            <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-blue-500 flex items-center justify-center shadow-sm">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-theme-text mb-1">Welcome back</h1>
            <p className="text-sm text-theme-muted">Log in to your HRMS</p>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-100 flex items-start gap-2 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  placeholder="you@company.com"
                  className="w-full pl-10 pr-3 py-2.5 border border-theme-border rounded-lg text-sm bg-background text-theme-text focus:border-blue-500 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                  placeholder="Your password"
                  className="w-full pl-10 pr-3 py-2.5 border border-theme-border rounded-lg text-sm bg-background text-theme-text focus:border-blue-500 outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition disabled:opacity-50"
            >
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <p className="text-xs text-theme-muted text-center mt-6">
            Don't have an account?{' '}
            <Link to="/apps/hrms/register" className="font-semibold text-blue-500 hover:text-blue-600">
              Start free trial
            </Link>
          </p>
        </div>
      </div>
    </HRMSAuthLayout>
  );
}
