import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import Input from '../../components/shared/Input.jsx';
import Button from '../../components/shared/Button.jsx';
import Logo from '../../components/public/Logo.jsx';
import { usePublicConfig } from '../../hooks/usePublicConfig.js';

export default function SignupPage() {
  const { content } = usePublicConfig();
  const brand = content?.brand || {};
  const navigate = useNavigate();
  const { signup, loading } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    organization: '',
  });
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await signup(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Signup failed');
    }
  };

  return (
    // 1. Changed background to dark
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-[#0a0a0a]">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-block">
            <Logo brand={brand} size="lg" />
          </div>
        </div>

        {/* 2. Changed card to dark glassmorphism */}
        <div className="rounded-2xl p-8 shadow-2xl bg-[#111111] border border-white/10">
          <h1 className="text-2xl font-bold mb-1 text-white">Create your account</h1>
          <p className="text-sm text-white/50 mb-8">Start free — no credit card required</p>

          {/* 3. Updated error styling for dark mode */}
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <Input
              label="Your name"
              placeholder="John Doe"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              autoFocus
            />
            <Input
              label="Work email"
              type="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <Input
              label="Organization (optional)"
              placeholder="Acme Corp"
              value={form.organization}
              onChange={(e) => setForm({ ...form, organization: e.target.value })}
              hint="We'll create your workspace automatically"
            />
            <Input
              label="Password"
              type="password"
              placeholder="At least 8 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={8}
            />

            <Button type="submit" variant="emerald" size="lg" className="w-full" loading={loading}>
              Create account
            </Button>
          </form>

          {/* 4. Updated text colors */}
          <p className="mt-8 text-center text-sm text-white/60">
            Already have an account?{' '}
            <Link to="/login" className="text-emerald-400 font-semibold hover:text-emerald-300">
              Log in
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-white/40">
          By signing up you agree to our Terms & Privacy Policy
        </p>
      </div>
    </div>
  );
}