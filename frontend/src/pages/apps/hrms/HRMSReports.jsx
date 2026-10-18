import { useState } from 'react';
import { FileText, Download, Shield, Receipt, Wallet, Percent, Landmark } from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';

const REPORTS = [
  { id: 'pf-challan',   title: 'PF Challan (ECR)',        desc: 'EPFO ECR file for the month', icon: Shield,   color: 'emerald' },
  { id: 'esi-challan',  title: 'ESI Return',              desc: 'ESIC monthly contribution',    icon: Shield,   color: 'blue' },
  { id: 'pt-challan',   title: 'Professional Tax',        desc: 'State-wise PT return',         icon: Percent,  color: 'purple' },
  { id: 'tds-report',   title: 'TDS / 24Q',               desc: 'Quarterly TDS statement',      icon: Receipt,  color: 'amber' },
  { id: 'form-16',      title: 'Tax Summary',             desc: 'Employee tax computation (CSV)', icon: FileText, color: 'rose' },
  { id: 'bank-advice',  title: 'Bank advice CSV',         desc: 'NEFT file for bank upload',    icon: Landmark, color: 'cyan' },
  { id: 'salary-register', title: 'Salary Register',      desc: 'Month-wise salary summary',    icon: Wallet,   color: 'indigo' },
];

const COLORS = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue:    'bg-blue-50 text-blue-700 border-blue-200',
  purple:  'bg-purple-50 text-purple-700 border-purple-200',
  amber:   'bg-amber-50 text-amber-700 border-amber-200',
  rose:    'bg-rose-50 text-rose-700 border-rose-200',
  cyan:    'bg-cyan-50 text-cyan-700 border-cyan-200',
  indigo:  'bg-indigo-50 text-indigo-700 border-indigo-200',
};

const EXTS = {
  'pf-challan': 'txt',
  'esi-challan': 'csv',
  'pt-challan': 'csv',
  'tds-report': 'csv',
  'form-16': 'csv',
  'bank-advice': 'csv',
  'salary-register': 'csv',
};

const thisMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export default function HRMSReports() {
  const [month, setMonth] = useState(thisMonth());
  const [busy, setBusy] = useState(null);

  const download = async (reportId) => {
    setBusy(reportId);
    try {
      const token = localStorage.getItem('hrms_token');
      const base = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
      const res = await fetch(`${base}/apps/hrms/reports/${reportId}?month=${month}`, {
        headers: { Authorization: 'Bearer ' + token },
      });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportId}-${month}.${EXTS[reportId] || 'csv'}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || 'Download failed');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-theme-text">Reports</h1>
        <p className="text-xs text-theme-muted mt-0.5">
          Statutory reports and files for compliance
        </p>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border p-4 flex items-center gap-3">
        <label className="text-xs font-semibold text-theme-text">Report month</label>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORTS.map((r) => {
          const Icon = r.icon;
          const colorCls = COLORS[r.color] || COLORS.blue;
          const isBusy = busy === r.id;
          return (
            <div key={r.id} className="bg-background rounded-2xl border border-theme-border p-5 flex flex-col">
              <div className={`w-10 h-10 rounded-lg border ${colorCls} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-sm font-semibold text-theme-text mb-1">{r.title}</div>
              <div className="text-xs text-theme-muted mb-4 flex-1">{r.desc}</div>
              <button
                onClick={() => download(r.id)}
                disabled={isBusy}
                className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                {isBusy ? 'Preparing…' : 'Download CSV'}
              </button>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-theme-muted text-center">
        Backend report handlers are being built. Some downloads may return 404 until completed.
      </p>
    </div>
  );
}
