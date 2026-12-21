import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/client.js';

export default function InviteAccept() {
  const { token } = useParams();
  const nav = useNavigate();
  const [inv, setInv] = useState(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/invitations/${token}`)
      .then((r) => setInv(r.data?.data || r.data))
      .catch((e) => setErr(e.response?.data?.message || 'Invalid invite'));
  }, [token]);

  const accept = async () => {
    if (!password || password.length < 6) {
      setErr('Password must be at least 6 characters');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      const res = await api.post(`/invitations/${token}/accept`, { name, password });
      const data = res.data?.data || res.data;
      if (data?.accessToken) localStorage.setItem('accessToken', data.accessToken);
      const firstApp = (inv?.appSlugs || [])[0];
      const APP_ROUTES = {
        'ascentiq-hrms': '/apps/hrms/login',
        'ascentiq-jira': '/apps/jira/login',
        'ascentiq-follow': '/apps/follow/login',
        'builder': '/apps/builder/login',
      };
      nav(APP_ROUTES[firstApp] || '/dashboard/apps');
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to accept invitation');
    } finally {
      setBusy(false);
    }
  };

  if (err) return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl p-8 max-w-md text-center space-y-3 shadow">
        <div className="text-red-600 font-semibold">{err}</div>
      </div>
    </div>
  );
  if (!inv) return <div className="p-10 text-center">Loading invitation…</div>;

  const appNames = (inv.appSlugs || []).map(s =>
    s === 'builder' ? 'E-commerce' : s.replace('ascentiq-', '').replace(/^\w/, c => c.toUpperCase())
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white rounded-2xl shadow p-8 max-w-md w-full space-y-4">
        <h1 className="text-2xl font-bold">You're invited to {inv.orgName}</h1>
        <p className="text-sm text-gray-600">
          {inv.invitedBy ? <>Invited by <strong>{inv.invitedBy}</strong> — </> : null}
          <strong>{inv.email}</strong>
        </p>

        {appNames.length > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-sm">
            <div className="font-semibold text-emerald-900 mb-1">You'll get access to:</div>
            <ul className="list-disc pl-5 text-emerald-700 space-y-0.5">
              {appNames.map((n, i) => <li key={i}>{n}</li>)}
            </ul>
          </div>
        )}

        <input
          className="border p-3 rounded-xl w-full"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="border p-3 rounded-xl w-full"
          type="password"
          placeholder="Set a password (min 6 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {err && <div className="text-sm text-red-600">{err}</div>}

        <button
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl w-full disabled:opacity-50"
          disabled={busy}
          onClick={accept}
        >
          {busy ? 'Joining…' : 'Join workspace'}
        </button>
      </div>
    </div>
  );
}
