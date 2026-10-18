import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Mail, Lock, User, Building2, Phone, AlertCircle } from 'lucide-react';
import HRMSAuthLayout from '../../../layouts/HRMSAuthLayout.jsx';
import { useHrmsAuth } from '../../../context/HrmsAuthContext.jsx';

export default function HRMSRegister() {
  const navigate = useNavigate();
  const { register } = useHrmsAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    organizationName: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.name || !form.email || !form.password || !form.organizationName) {
      setError('Please fill all required fields');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    try {
      await register(form);
      navigate('/apps/hrms/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <HRMSAuthLayout>
      <div className="max-w-md mx-auto py-12 px-6">
        <div className="bg-background rounded-2xl border border-theme-border p-8 shadow-sm">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-blue-500 flex items-center justify-center shadow-sm">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-theme-text mb-1">Start your HRMS</h1>
            <p className="text-sm text-theme-muted">14-day free trial · No credit card</p>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-100 flex items-start gap-2 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full name */}
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">Your Name *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-10 pr-3 py-2.5 border border-theme-border rounded-lg text-sm bg-background text-theme-text focus:border-blue-500 outline-none"
                  required
                />
              </div>
            </div>

            {/* Organization */}
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">Organization Name *</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                <input
                  type="text"
                  value={form.organizationName}
                  onChange={(e) => set('organizationName', e.target.value)}
                  placeholder="Acme Corp"
                  className="w-full pl-10 pr-3 py-2.5 border border-theme-border rounded-lg text-sm bg-background text-theme-text focus:border-blue-500 outline-none"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">Work Email *</label>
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

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">Phone (optional)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-3 py-2.5 border border-theme-border rounded-lg text-sm bg-background text-theme-text focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">Password * (min 8)</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full pl-10 pr-3 py-2.5 border border-theme-border rounded-lg text-sm bg-background text-theme-text focus:border-blue-500 outline-none"
                  required
                  minLength={8}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition disabled:opacity-50"
            >
              {loading ? 'Creating organization…' : 'Start Free Trial'}
            </button>
          </form>

          <p className="text-xs text-theme-muted text-center mt-6">
            Already have an account?{' '}
            <Link to="/apps/hrms/login" className="font-semibold text-blue-500 hover:text-blue-600">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </HRMSAuthLayout>
  );
}
