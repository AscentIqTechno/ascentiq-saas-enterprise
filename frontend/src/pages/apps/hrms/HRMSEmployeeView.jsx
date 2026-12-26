import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Mail, Phone, Calendar, Building2, MapPin, Briefcase,
  GraduationCap, FileText, CreditCard, User, Wallet, Download,
  AlertCircle,
} from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

const fmtDate = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return '—'; }
};

const fmtMoney = (paise) => {
  if (paise === null || paise === undefined) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format((Number(paise) || 0) / 100);
};

export default function HRMSEmployeeView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [emp, setEmp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    hrmsApi.getEmployee(id)
      .then((res) => setEmp(res?.employee || res?.data?.employee || null))
      .catch((err) => setError(err?.response?.data?.message || 'Failed to load'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  if (error || !emp) {
    return (
      <div className="max-w-2xl mx-auto bg-background rounded-2xl border border-theme-border p-8 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <p className="text-sm text-theme-muted mb-4">{error || 'Employee not found'}</p>
        <button onClick={() => navigate`/apps/${tenantSlug}/${appSlug}/dashboard/employees`} className="text-sm font-semibold text-blue-600">Back to employees</button>
      </div>
    );
  }

  const initials = ((emp.firstName?.[0] || '') + (emp.lastName?.[0] || '')).toUpperCase();
  const addr = emp.presentAddress || {};
  const salary = emp.salary || {};
  const bank = emp.bankDetails || {};

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <button onClick={() => navigate`/apps/${tenantSlug}/${appSlug}/dashboard/employees`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-theme-muted hover:text-theme-text">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to employees
      </button>

      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-white/20 border border-white/30 flex items-center justify-center overflow-hidden flex-shrink-0">
            {emp.profileImage ? <img src={emp.profileImage} alt="" className="w-full h-full object-cover" /> : <span className="text-white text-2xl font-bold">{initials}</span>}
          </div>
          <div className="min-w-0">
            <div className="text-2xl font-bold mb-1 truncate">{emp.firstName} {emp.lastName}</div>
            <div className="text-sm text-blue-100 truncate">{emp.designation || 'Employee'} · {emp.employeeId}</div>
            <div className="mt-2 inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-white/15 border border-white/20">
              {(emp.status || 'active').replace('_', ' ')}
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card title="Contact">
          {emp.email && <Row icon={Mail} label="Email" value={emp.email} />}
          {emp.phone && <Row icon={Phone} label="Phone" value={emp.phone} />}
          {emp.dateOfBirth && <Row icon={Calendar} label="DOB" value={fmtDate(emp.dateOfBirth)} />}
          {emp.gender && <Row icon={User} label="Gender" value={emp.gender} />}
          {emp.maritalStatus && <Row icon={User} label="Marital" value={emp.maritalStatus} />}
        </Card>

        <Card title="Job">
          {emp.department?.name && <Row icon={Building2} label="Department" value={emp.department.name} />}
          {emp.designation && <Row icon={Briefcase} label="Designation" value={emp.designation} />}
          <Row icon={Calendar} label="Joined" value={fmtDate(emp.dateOfJoining)} />
          {emp.employmentType && <Row icon={Briefcase} label="Type" value={emp.employmentType} />}
          {emp.workLocation && <Row icon={MapPin} label="Location" value={emp.workLocation} />}
        </Card>

        <Card title="Present address">
          {addr.line1 || addr.city ? (
            <>
              {addr.line1 && <div className="text-sm text-theme-text">{addr.line1}</div>}
              {addr.line2 && <div className="text-sm text-theme-text">{addr.line2}</div>}
              <div className="text-sm text-theme-muted">{[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}</div>
            </>
          ) : <div className="text-xs text-theme-muted">Not provided</div>}
        </Card>

        <Card title="Salary structure">
          <Row icon={Wallet} label="Basic" value={fmtMoney(salary.basic)} />
          <Row icon={Wallet} label="HRA" value={fmtMoney(salary.hra)} />
          <Row icon={Wallet} label="Gross" value={fmtMoney((salary.basic || 0) + (salary.hra || 0) + (salary.conveyance || 0) + (salary.specialAllowance || 0) + (salary.otherAllowances || 0))} />
          {emp.ctcAnnual > 0 && <Row icon={Wallet} label="Annual CTC" value={fmtMoney(emp.ctcAnnual)} />}
        </Card>

        <Card title="Bank details">
          {bank.bankName ? (
            <>
              <Row icon={CreditCard} label="Bank" value={bank.bankName} />
              <Row icon={CreditCard} label="Account" value={bank.accountNumber ? '••••' + String(bank.accountNumber).slice(-4) : '—'} />
              {bank.ifsc && <Row icon={CreditCard} label="IFSC" value={bank.ifsc} />}
            </>
          ) : <div className="text-xs text-theme-muted">Not provided</div>}
        </Card>

        <Card title="Compliance (India)">
          {emp.panNumber && <Row icon={FileText} label="PAN" value={emp.panNumber} />}
          {emp.aadharNumber && <Row icon={FileText} label="Aadhar" value={'••••' + String(emp.aadharNumber).slice(-4)} />}
          {emp.pfNumber && <Row icon={FileText} label="PF" value={emp.pfNumber} />}
          {emp.uanNumber && <Row icon={FileText} label="UAN" value={emp.uanNumber} />}
        </Card>
      </div>

      {/* Education */}
      {Array.isArray(emp.education) && emp.education.length > 0 && (
        <Card title="Education">
          {emp.education.map((e, i) => (
            <div key={i} className="flex items-start gap-3 py-2 border-b border-theme-border last:border-0">
              <GraduationCap className="w-4 h-4 text-theme-muted mt-0.5 flex-shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-theme-text">{e.degree || '—'}</div>
                <div className="text-xs text-theme-muted">{e.institution || ''} {e.startYear ? `· ${e.startYear}–${e.endYear || ''}` : ''}</div>
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* Documents */}
      {Array.isArray(emp.documents) && emp.documents.length > 0 && (
        <Card title="Documents">
          <ul className="divide-y divide-theme-border">
            {emp.documents.map((d) => (
              <li key={d._id} className="py-3 flex items-center gap-3">
                <FileText className="w-4 h-4 text-theme-muted flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-theme-text capitalize">{d.type || 'Document'}</div>
                  <div className="text-[11px] text-theme-muted">{d.fileName || ''}</div>
                </div>
                <a href={d.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="bg-background rounded-2xl border border-theme-border p-5">
      <h3 className="text-sm font-semibold text-theme-text mb-3">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Icon className="w-3.5 h-3.5 text-theme-muted flex-shrink-0" />
      <span className="text-theme-muted min-w-[80px]">{label}</span>
      <span className="text-theme-text truncate">{value}</span>
    </div>
  );
}
