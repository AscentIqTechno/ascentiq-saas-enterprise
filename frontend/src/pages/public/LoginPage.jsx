import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth } from '../../hooks/useAuth.js';
import Input from '../../components/shared/Input.jsx';
import Button from '../../components/shared/Button.jsx';
import Logo from '../../components/public/Logo.jsx';
import { usePublicConfig } from '../../hooks/usePublicConfig.js';

export default function LoginPage() {
  const { content } = usePublicConfig();
  const brand = content?.brand || {};
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, error } = useAuth();
  const { isAuthenticated, bootstrapped, user } = useSelector((s) => s.auth);

  const [form, setForm] = useState({ email: '', password: '' });
  const [localError, setLocalError] = useState('');
  const [redirectTo, setRedirectTo] = useState(null);

  useEffect(() => {
    if (bootstrapped && isAuthenticated && user) {
      const dest = user.platformRole === 'ascentiq_master' ? '/admin' : '/dashboard';
      setRedirectTo(dest);
    }
  }, [bootstrapped, isAuthenticated, user]);

  if (redirectTo) return <Navigate to={redirectTo} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    try {
      const data = await login(form.email, form.password);
      const dest = location.state?.from?.pathname || '/dashboard';
      if (data?.user?.platformRole === 'ascentiq_master') {
        navigate('/admin');
      } else {
        navigate(dest);
      }
    } catch (err) {
      setLocalError(err?.response?.data?.message || 'Login failed');
    }
  };

  return (
    // Changed bg-background-alt to dark #0a0a0a
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-[#0a0a0a]">

      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-block">
            <Logo brand={brand} size="lg" />
          </div>
        </div>

        {/* Changed card to dark glassmorphism */}
        <div className="rounded-2xl p-8 shadow-2xl bg-[#111111] border border-white/10">
          <h1 className="text-2xl font-bold mb-1 text-white">Welcome back</h1>
          <p className="text-sm text-white/50 mb-8">Log in to your account</p>

          {(error || localError) && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              {localError || error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            {/* Note: Your <Input /> component might need dark mode styles internally. 
                If the inputs still look white, you'll need to add bg-[#0a0a0a] text-white to your Input.jsx component */}
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              autoFocus
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-white/60">
                <input type="checkbox" className="rounded bg-[#0a0a0a] border-white/20" />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-emerald-400 font-medium hover:text-emerald-300">
                Forgot?
              </Link>
            </div>

            <Button type="submit" variant="emerald" size="lg" className="w-full" loading={loading}>
              Log in
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-white/60">
            Don't have an account?{' '}
            <Link to="/signup" className="text-emerald-400 font-semibold hover:text-emerald-300">
              Sign up free
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-white/40">
          Admin? <Link to="/admin/login" className="text-white/60 hover:text-white transition-colors">Log in here</Link>
        </p>
      </div>
    </div>
  );
}