import { useEffect, useState } from 'react';
import { tenantApi } from '../../api/tenantApi.js';
import Spinner from '../../components/shared/Spinner.jsx';

export default function UserTeam() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviting, setInviting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    setLoading(true);
    tenantApi
      .listMembers()
      .then((res) => setMembers(res?.data?.members || []))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const invite = async () => {
    if (!inviteEmail) return;
    setInviting(true);
    try {
      await tenantApi.inviteMember({ email: inviteEmail, name: inviteName, role: 'tenant_staff' });
      setInviteEmail('');
      setInviteName('');
      setShowForm(false);
      load();
    } catch (err) {
      alert(err?.response?.data?.message || 'Invite failed');
    }
    setInviting(false);
  };

  const remove = async (userId) => {
    if (!confirm('Remove this member?')) return;
    try {
      await tenantApi.removeMember(userId);
      load();
    } catch (err) {
      alert(err?.response?.data?.message || 'Remove failed');
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">Team</h1>
          <p className="text-sm text-theme-muted">{members.length} member{members.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition"
        >
          + Invite
        </button>
      </div>

      {showForm && (
        <div className="bg-background rounded-2xl border border-theme-border p-5 space-y-3">
          <input
            type="text"
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            placeholder="Name (optional)"
            className="w-full px-3.5 py-2.5 text-sm border border-theme-border rounded-xl outline-none focus:border-emerald-500"
          />
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="email@example.com"
            className="w-full px-3.5 py-2.5 text-sm border border-theme-border rounded-xl outline-none focus:border-emerald-500"
          />
          <div className="flex gap-2">
            <button
              onClick={invite}
              disabled={inviting || !inviteEmail}
              className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-xl transition disabled:opacity-50"
            >
              {inviting ? 'Sending...' : 'Send invite'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 text-sm font-semibold text-theme-muted hover:text-theme-text"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="bg-background rounded-2xl border border-theme-border divide-y divide-gray-100">
        {members.map((m) => (
          <div key={m.id} className="flex items-center gap-3 p-4">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-white text-sm font-bold">
              {m.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-theme-text truncate">{m.name}</div>
              <div className="text-xs text-theme-muted truncate">{m.email}</div>
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              m.isOwner ? 'bg-emerald-100 text-emerald-700' : 'bg-background-alt text-theme-muted'
            }`}>
              {m.isOwner ? 'Owner' : m.role?.replace('tenant_', '') || 'Member'}
            </span>
            {!m.isOwner && (
              <button
                onClick={() => remove(m.id)}
                className="text-xs text-red-500 hover:text-red-700 px-2"
                title="Remove"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
