import { useTenantPath } from "../../../utils/tenantPaths";
import { useTranslation } from "react-i18next";
import hrmsI18n from "./i18n";
import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Plus, Search, Pencil, Trash2, X, AlertCircle,
  ChevronLeft, ChevronRight, Mail, Building2, Calendar,
  Key, Eye, EyeOff, RefreshCw, Copy, Check, ShieldCheck,
  IndianRupee, GraduationCap, Phone, Upload, Loader2, FileText, Image as ImageIcon,
} from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

// ════════════════════════════════════════════════════════════════════
//  Constants & helpers
// ════════════════════════════════════════════════════════════════════
const STATUS_OPTIONS = ['active', 'on_leave', 'resigned', 'terminated'];
const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'intern'];
const ROLE_OPTIONS = [
  { value: 'hrms_employee', label: 'Employee (self-service only)' },
  { value: 'hrms_manager',  label: 'Manager (can view reports)' },
  { value: 'hrms_accountant', label: 'Accountant (payroll + payouts only)' },
  { value: 'hrms_admin',    label: 'Admin (full access)' },
];

const DOC_TYPE_OPTIONS = [
  { value: 'aadhar',  label: 'Aadhar Card' },
  { value: 'pan',     label: 'PAN Card' },
  { value: '10th',    label: '10th Marksheet' },
  { value: '12th',    label: '12th Marksheet' },
  { value: 'degree',  label: 'Degree Certificate' },
  { value: 'offer',   label: 'Offer Letter' },
  { value: 'resume',  label: 'Resume' },
  { value: 'other',   label: 'Other' },
];

const STATUS_STYLES = {
  active:     'bg-emerald-50 text-emerald-700 border-emerald-200',
  on_leave:   'bg-amber-50 text-amber-700 border-amber-200',
  resigned:   'bg-gray-100 text-gray-600 border-gray-200',
  terminated: 'bg-red-50 text-red-700 border-red-200',
};

const INPUT =
  'w-full px-3 py-2 text-sm bg-background border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500';

const fmtDate = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return '—'; }
};

const initials = (emp) =>
  ((emp.firstName?.[0] || '') + (emp.lastName?.[0] || '')).toUpperCase() || '?';

const generatePassword = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 10; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
};

// Rupees ⇄ paise (backend stores paise)
const rupeesToPaise = (r) => Math.round((Number(r) || 0) * 100);
const paiseToRupees = (p) => (Number(p) || 0) / 100;
const fmtINR = (paise) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format((Number(paise) || 0) / 100);

// ════════════════════════════════════════════════════════════════════
//  Page
// ════════════════════════════════════════════════════════════════════
export default function HRMSEmployees() {
  const { base } = useTenantPath();
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [department, setDepartment] = useState('');
  const [departments, setDepartments] = useState([]);

  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [credentials, setCredentials] = useState(null);

  useEffect(() => {
    hrmsApi.listDepartments({ limit: 200 })
      .then((res) => {
        const data = res?.data || res?.items || res?.departments || [];
        setDepartments(Array.isArray(data) ? data : []);
      })
      .catch(() => setDepartments([]));
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = { page, limit };
    if (search.trim()) params.q = search.trim();
    if (status) params.status = status;
    if (department) params.department = department;

    hrmsApi.listEmployees(params)
      .then((res) => {
        const list = res?.data || res?.items || res?.employees || [];
        const count = res?.pagination?.total ?? res?.total ?? list.length;
        setItems(Array.isArray(list) ? list : []);
        setTotal(count);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || 'Failed to load employees');
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, limit, search, status, department]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="max-w-7xl mx-auto space-y-5 px-6 py-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-theme-text">{t("employees.title")}</h1>
          <p className="text-xs text-theme-muted mt-0.5">
            {total === 0 ? t("employees.noEmployees") : t("employees.total", { count: total })}
          </p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition shadow-sm"
        >
          <Plus className="w-4 h-4" />{t("employees.add")}</button>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder={t("employees.searchPlaceholder")}
            className="w-full pl-9 pr-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>
        <div className="flex gap-3">
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg"
          >
            <option value="">{t("employees.allStatuses")}</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{t(`employees.status${s.replace(/_/g,"").replace(/^./,c=>c.toUpperCase())}`)}</option>)}
          </select>
          <select
            value={department}
            onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg"
          >
            <option value="">{t("employees.allDepartments")}</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-sm text-theme-muted mb-4">{error}</p>
            <button onClick={load} className="text-sm font-semibold text-blue-600">{t("employees.retry")}</button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
            <h3 className="text-sm font-semibold text-theme-text mb-1">
              {search || status || department ? t("employees.noMatching") : t("employees.noEmployees")}
            </h3>
            <p className="text-xs text-theme-muted mb-5">
              {search || status || department ? t("employees.tryAdjust") : t("employees.subtitle")}
            </p>
            {!search && !status && !department && (
              <button
                onClick={() => setEditing('new')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg"
              >
                <Plus className="w-4 h-4" />{t("employees.add")}</button>
            )}
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                  <tr>
                    <th className="text-left px-5 py-3 font-semibold">{t("employees.employee")}</th>
                    <th className="text-left px-5 py-3 font-semibold">ID</th>
                    <th className="text-left px-5 py-3 font-semibold">{t("employees.department")}</th>
                    <th className="text-left px-5 py-3 font-semibold">{t("employees.designation")}</th>
                    <th className="text-left px-5 py-3 font-semibold">{t("employees.joined")}</th>
                    <th className="text-left px-5 py-3 font-semibold">{t("employees.statusTitle")}</th>
                    <th className="text-right px-5 py-3 font-semibold">{t("employees.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme-border">
                  {items.map((emp) => (
                    <tr key={emp._id} className="hover:bg-background-alt/50 transition">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {emp.profileImage ? (
                              <img src={emp.profileImage} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-blue-700 text-xs font-bold">{initials(emp)}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link to={`${base}/employees/${emp._id}`} className="font-semibold text-theme-text truncate hover:text-blue-600">
                              {emp.firstName} {emp.lastName}
                            </Link>
                            {emp.email && (
                              <div className="text-xs text-theme-muted truncate flex items-center gap-1">
                                <Mail className="w-3 h-3" />{emp.email}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-theme-muted font-mono text-xs">{emp.employeeId}</td>
                      <td className="px-5 py-3 text-theme-text">{emp.department?.name || '—'}</td>
                      <td className="px-5 py-3 text-theme-text">{emp.designation || '—'}</td>
                      <td className="px-5 py-3 text-theme-muted text-xs">{fmtDate(emp.dateOfJoining)}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide border ${STATUS_STYLES[emp.status] || STATUS_STYLES.active}`}>
                          {(emp.status || 'active').replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button onClick={() => setEditing(emp)} className="p-1.5 rounded-md text-theme-muted hover:text-blue-600 hover:bg-blue-50" title="Edit">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleting(emp)} className="p-1.5 rounded-md text-theme-muted hover:text-red-600 hover:bg-red-50" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-theme-border">
              {items.map((emp) => (
                <div key={emp._id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-700 text-sm font-bold">{initials(emp)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-theme-text truncate">{emp.firstName} {emp.lastName}</div>
                      <div className="text-xs text-theme-muted">{emp.employeeId}</div>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-theme-muted">
                        {emp.department?.name && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{emp.department.name}</span>}
                        {emp.dateOfJoining && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{fmtDate(emp.dateOfJoining)}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex justify-end gap-2">
                    <button onClick={() => setEditing(emp)} className="text-xs font-semibold text-blue-600 px-3 py-1.5 rounded-md hover:bg-blue-50">{t("employees.edit")}</button>
                    <button onClick={() => setDeleting(emp)} className="text-xs font-semibold text-red-600 px-3 py-1.5 rounded-md hover:bg-red-50">{t("employees.delete")}</button>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="px-5 py-3 border-t border-theme-border flex items-center justify-between">
                <span className="text-xs text-theme-muted">Page {page} of {totalPages}</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="p-1.5 rounded-md text-theme-muted hover:text-theme-text hover:bg-background-alt disabled:opacity-30">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-1.5 rounded-md text-theme-muted hover:text-theme-text hover:bg-background-alt disabled:opacity-30">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {editing && (
        <EmployeeFormModal
          employee={editing === 'new' ? null : editing}
          departments={departments}
          onClose={() => setEditing(null)}
          onSaved={(creds) => {
            setEditing(null);
            load();
            if (creds) setCredentials(creds);
          }}
        />
      )}

      {deleting && (
        <ConfirmDeleteModal
          employee={deleting}
          onClose={() => setDeleting(null)}
          onConfirmed={() => { setDeleting(null); load(); }}
        />
      )}

      {credentials && (
        <CredentialsModal creds={credentials} onClose={() => setCredentials(null)} />
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Employee Form Modal — Identity / Address / Job / Salary / Bank & Docs / Education / Login / Status
// ════════════════════════════════════════════════════════════════════
function EmployeeFormModal({ employee, departments, onClose, onSaved }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const isEdit = !!employee;
  const [tab, setTab] = useState('identity');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState(() => ({
    employeeId: employee?.employeeId || '',
    firstName: employee?.firstName || '',
    lastName: employee?.lastName || '',
    email: employee?.email || '',
    phone: employee?.phone || '',
    dateOfBirth: employee?.dateOfBirth ? String(employee.dateOfBirth).slice(0, 10) : '',
    gender: employee?.gender || '',
    maritalStatus: employee?.maritalStatus || '',
    profileImage: employee?.profileImage || '',

    presentAddress:   { ...defaultAddr(employee?.presentAddress) },
    permanentAddress: { ...defaultAddr(employee?.permanentAddress) },
    sameAsPresent:    !!employee?.sameAsPresent,
    emergencyContact: {
      name: employee?.emergencyContact?.name || '',
      relationship: employee?.emergencyContact?.relationship || '',
      phone: employee?.emergencyContact?.phone || '',
    },
    education: Array.isArray(employee?.education) && employee.education.length
      ? employee.education.map((e) => ({ ...e }))
      : [],

    department: employee?.department?._id || employee?.department || '',
    designation: employee?.designation || '',
    dateOfJoining: employee?.dateOfJoining ? String(employee.dateOfJoining).slice(0, 10) : '',
    employmentType: employee?.employmentType || 'full-time',
    workLocation: employee?.workLocation || '',

    // Salary (rupees in form, converted to paise on submit)
    basic:             employee?.salary?.basic ? paiseToRupees(employee.salary.basic) : '',
    hra:               employee?.salary?.hra ? paiseToRupees(employee.salary.hra) : '',
    conveyance:        employee?.salary?.conveyance ? paiseToRupees(employee.salary.conveyance) : '',
    medicalAllowance:  employee?.salary?.medicalAllowance ? paiseToRupees(employee.salary.medicalAllowance) : '',
    specialAllowance:  employee?.salary?.specialAllowance ? paiseToRupees(employee.salary.specialAllowance) : '',
    otherAllowances:   employee?.salary?.otherAllowances ? paiseToRupees(employee.salary.otherAllowances) : '',
    bonus:             employee?.salary?.bonus ? paiseToRupees(employee.salary.bonus) : '',
    incentive:         employee?.salary?.incentive ? paiseToRupees(employee.salary.incentive) : '',
    pf:                employee?.salary?.pf ? paiseToRupees(employee.salary.pf) : '',
    esi:               employee?.salary?.esi ? paiseToRupees(employee.salary.esi) : '',
    professionalTax:   employee?.salary?.professionalTax ? paiseToRupees(employee.salary.professionalTax) : '',
    incomeTax:         employee?.salary?.incomeTax ? paiseToRupees(employee.salary.incomeTax) : '',
    loanDeduction:     employee?.salary?.loanDeduction ? paiseToRupees(employee.salary.loanDeduction) : '',
    advanceDeduction:  employee?.salary?.advanceDeduction ? paiseToRupees(employee.salary.advanceDeduction) : '',
    otherDeductions:   employee?.salary?.otherDeductions ? paiseToRupees(employee.salary.otherDeductions) : '',
    ctcAnnual:         employee?.ctcAnnual ? paiseToRupees(employee.ctcAnnual) : '',

    // Bank & Docs
    accountNumber: employee?.bankDetails?.accountNumber || '',
    ifsc: employee?.bankDetails?.ifsc || '',
    bankName: employee?.bankDetails?.bankName || '',
    branchName: employee?.bankDetails?.branchName || '',
    accountHolder: employee?.bankDetails?.accountHolder || '',
    accountType: employee?.bankDetails?.accountType || 'savings',
    panNumber: employee?.panNumber || '',
    aadharNumber: employee?.aadharNumber || '',
    pfNumber: employee?.pfNumber || '',
    esiNumber: employee?.esiNumber || '',
    uanNumber: employee?.uanNumber || '',

    status: employee?.status || 'active',
    dateOfExit: employee?.dateOfExit ? String(employee.dateOfExit).slice(0, 10) : '',
  }));

  // Login tab state (create only)
  const [createLogin, setCreateLogin] = useState(!isEdit);
  const [loginEmail, setLoginEmail] = useState(employee?.email || '');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginRole, setLoginRole] = useState('hrms_employee');
  const [showPw, setShowPw] = useState(false);

  // uploads
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docType, setDocType] = useState('aadhar');
  const [documents, setDocuments] = useState(employee?.documents || []);

  useEffect(() => {
    if (isEdit) return;
    hrmsApi.getNextEmployeeId?.()
      .then((res) => {
        const id = res?.employeeId || res?.data?.employeeId;
        if (id) setForm((f) => ({ ...f, employeeId: id }));
      })
      .catch(() => {});
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit && createLogin && form.email && !loginEmail) {
      setLoginEmail(form.email);
    }
  }, [form.email, isEdit, createLogin, loginEmail]);

  // Auto-copy present → permanent when sameAsPresent is on
  useEffect(() => {
    if (form.sameAsPresent) {
      setForm((f) => ({ ...f, permanentAddress: { ...f.presentAddress } }));
    }
  }, [form.sameAsPresent, form.presentAddress]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { setError('Image must be under 3 MB'); return; }

    if (isEdit && employee?._id) {
      setUploadingAvatar(true);
      try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await hrmsApi.uploadEmployeeAvatar(employee._id, fd);
        set('profileImage', res?.profileImage || res?.data?.profileImage || '');
      } catch (err) {
        setError(err?.response?.data?.message || 'Upload failed');
      } finally {
        setUploadingAvatar(false);
      }
      return;
    }

    // New employee — preview locally, uploaded after save
    const reader = new FileReader();
    reader.onloadend = () => set('profileImage', reader.result);
    reader.readAsDataURL(file);
  };

  const handleDocUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setError('File must be under 10 MB'); return; }
    if (!isEdit || !employee?._id) {
      setError('Save the employee first, then upload documents.');
      return;
    }
    setUploadingDoc(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('docType', docType);
      const res = await hrmsApi.uploadEmployeeDocument
        ? await hrmsApi.uploadEmployeeDocument(employee._id, fd)
        : await hrmsApi.uploadEmployeeDoc(employee._id, fd);
      setDocuments(res?.documents || res?.data?.documents || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Upload failed');
    } finally {
      setUploadingDoc(false);
    }
  };

  const removeDoc = async (docId) => {
    if (!isEdit || !employee?._id) return;
    try {
      const res = await hrmsApi.deleteEmployeeDocument
        ? await hrmsApi.deleteEmployeeDocument(employee._id, docId)
        : await hrmsApi.deleteEmployeeDoc(employee._id, docId);
      setDocuments(res?.documents || res?.data?.documents || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Delete failed');
    }
  };

  // CTC → component split
  const autoFillFromCtc = () => {
    const ctc = Number(form.ctcAnnual || 0);
    if (ctc <= 0) return;
    const variablePct = 0.20;
    const annualVariable = Math.round(ctc * variablePct);
    const annualFixed = ctc - annualVariable;
    const monthly = Math.round(annualFixed / 12);
    const basic = Math.round(monthly * 0.40);
    const hra = Math.round(basic * 0.50);
    const conveyance = 1600;
    const medical = 1250;
    const special = Math.max(0, monthly - basic - hra - conveyance - medical);

    setForm((f) => ({
      ...f,
      basic, hra, conveyance, medicalAllowance: medical,
      specialAllowance: special, otherAllowances: 0,
      bonus: annualVariable, incentive: 0,
      pf: Math.round(basic * 0.12), professionalTax: 200,
      esi: 0, incomeTax: 0,
    }));
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setAddr = (which, k, v) => setForm((f) => ({ ...f, [which]: { ...f[which], [k]: v } }));
  const setEC = (k, v) => setForm((f) => ({ ...f, emergencyContact: { ...f.emergencyContact, [k]: v } }));

  const addEdu = () => setForm((f) => ({ ...f, education: [...f.education, { degree: '', institution: '', fieldOfStudy: '', startYear: '', endYear: '', grade: '' }] }));
  const removeEdu = (i) => setForm((f) => ({ ...f, education: f.education.filter((_, idx) => idx !== i) }));
  const setEdu = (i, k, v) => setForm((f) => ({ ...f, education: f.education.map((row, idx) => idx === i ? { ...row, [k]: v } : row) }));

  // Salary live preview
  const preview = useMemo(() => {
    const gross =
      Number(form.basic || 0) + Number(form.hra || 0) + Number(form.conveyance || 0) +
      Number(form.medicalAllowance || 0) + Number(form.specialAllowance || 0) +
      Number(form.otherAllowances || 0) + Number(form.bonus || 0) + Number(form.incentive || 0);
    const ded =
      Number(form.pf || 0) + Number(form.esi || 0) + Number(form.professionalTax || 0) +
      Number(form.incomeTax || 0) + Number(form.loanDeduction || 0) +
      Number(form.advanceDeduction || 0) + Number(form.otherDeductions || 0);
    return { gross, ded, net: gross - ded };
  }, [form.basic, form.hra, form.conveyance, form.medicalAllowance, form.specialAllowance, form.otherAllowances, form.bonus, form.incentive, form.pf, form.esi, form.professionalTax, form.incomeTax, form.loanDeduction, form.advanceDeduction, form.otherDeductions]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      employeeId: form.employeeId,
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: form.phone,
      dateOfBirth: form.dateOfBirth || undefined,
      gender: form.gender || undefined,
      maritalStatus: form.maritalStatus || undefined,
      profileImage: form.profileImage,

      presentAddress: form.presentAddress,
      permanentAddress: form.sameAsPresent ? form.presentAddress : form.permanentAddress,
      sameAsPresent: form.sameAsPresent,
      emergencyContact: form.emergencyContact,
      education: form.education,

      department: form.department || undefined,
      designation: form.designation,
      dateOfJoining: form.dateOfJoining || undefined,
      employmentType: form.employmentType,
      workLocation: form.workLocation,

      salary: {
        basic:             rupeesToPaise(form.basic),
        hra:               rupeesToPaise(form.hra),
        conveyance:        rupeesToPaise(form.conveyance),
        medicalAllowance:  rupeesToPaise(form.medicalAllowance),
        specialAllowance:  rupeesToPaise(form.specialAllowance),
        otherAllowances:   rupeesToPaise(form.otherAllowances),
        bonus:             rupeesToPaise(form.bonus),
        incentive:         rupeesToPaise(form.incentive),
        pf:                rupeesToPaise(form.pf),
        esi:               rupeesToPaise(form.esi),
        professionalTax:   rupeesToPaise(form.professionalTax),
        incomeTax:         rupeesToPaise(form.incomeTax),
        loanDeduction:     rupeesToPaise(form.loanDeduction),
        advanceDeduction:  rupeesToPaise(form.advanceDeduction),
        otherDeductions:   rupeesToPaise(form.otherDeductions),
      },
      ctcAnnual: rupeesToPaise(form.ctcAnnual),

      bankDetails: {
        accountNumber: form.accountNumber,
        ifsc: form.ifsc,
        bankName: form.bankName,
        branchName: form.branchName,
        accountHolder: form.accountHolder,
        accountType: form.accountType,
      },
      panNumber: form.panNumber,
      aadharNumber: form.aadharNumber,
      pfNumber: form.pfNumber,
      esiNumber: form.esiNumber,
      uanNumber: form.uanNumber,

      status: form.status,
      dateOfExit: form.dateOfExit || undefined,
    };

    if (isEdit) {
      payload.loginRole = loginRole;
    }

    if (!isEdit && createLogin) {
      if (!loginEmail.trim()) { setError(t("employees.errLoginEmail")); setSaving(false); return; }
      if (loginPassword.length < 8) { setError(t("employees.errPasswordMin")); setSaving(false); return; }
      payload.loginEmail = loginEmail.trim().toLowerCase();
      payload.loginPassword = loginPassword;
      payload.loginRole = loginRole;
    }

    try {
      if (isEdit) {
        await hrmsApi.updateEmployee(employee._id, payload);
        // If role changed and this employee has a linked HrmsUser, update it
        if (loginRole && employee?.userId) {
          try {
            await hrmsApi.updateUserRole(employee.userId, loginRole);
          } catch (_) { /* non-fatal */ }
        }
        onSaved(null);
      } else {
        const res = await hrmsApi.createEmployee(payload);
        const login = res?.login;
        const creds = login ? { email: login.email, password: loginPassword, role: login.role } : null;
        onSaved(creds);
      }
    } catch (err) {
      setError(err?.response?.data?.message || t("employees.errSaveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const TABS = [
    { id: 'identity', label: t("employees.tabIdentity") },
    { id: 'address', label: t("employees.tabAddress") },
    { id: 'job', label: t("employees.tabJob") },
    { id: 'salary', label: t("employees.tabSalary") },
    { id: 'bank', label: t("employees.tabBank") },
    { id: 'education', label: t("employees.tabEducation") },
    { id: 'documents', label: t("employees.tabDocuments") },
    { id: 'login', label: t("employees.tabLogin") },
    { id: 'status', label: t("employees.tabStatus") },
  ];

  return (
    <Modal onClose={onClose} title={isEdit ? t("employees.editTitle") : t("employees.addTitle")} maxWidth="max-w-3xl">
      <form onSubmit={submit}>
        <div className="px-6 border-b border-theme-border flex gap-1 overflow-x-auto">
          {TABS.map((tabItem) => (
            <button
              key={tabItem.id}
              type="button"
              onClick={() => setTab(tabItem.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition whitespace-nowrap ${
                tab === tabItem.id ? 'border-blue-500 text-blue-600' : 'border-transparent text-theme-muted hover:text-theme-text'
              }`}
            >
              {tabItem.label}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* IDENTITY */}
          {tab === 'identity' && (
            <div className="grid grid-cols-2 gap-4">
              <Field label={t("employees.empId")}><input value={form.employeeId} onChange={(e) => set('employeeId', e.target.value)} required className={INPUT} /></Field>
              <Field label={t("employees.firstName")}><input value={form.firstName} onChange={(e) => set('firstName', e.target.value)} required className={INPUT} /></Field>
              <Field label={t("employees.lastName")}><input value={form.lastName} onChange={(e) => set('lastName', e.target.value)} className={INPUT} /></Field>
              <Field label={t("employees.email")}><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={INPUT} /></Field>
              <Field label={t("employees.phone")}><input value={form.phone} onChange={(e) => set('phone', e.target.value)} className={INPUT} /></Field>
              <Field label={t("employees.dob")}><input type="date" value={form.dateOfBirth} onChange={(e) => set('dateOfBirth', e.target.value)} className={INPUT} /></Field>
              <Field label={t("employees.gender")}>
                <select value={form.gender} onChange={(e) => set('gender', e.target.value)} className={INPUT}>
                  <option value="">—</option><option value="male">{t("employees.male")}</option><option value="female">{t("employees.female")}</option><option value="other">{t("employees.other")}</option>
                </select>
              </Field>
              <Field label={t("employees.maritalStatus")}>
                <select value={form.maritalStatus} onChange={(e) => set('maritalStatus', e.target.value)} className={INPUT}>
                  <option value="">—</option><option value="single">{t("employees.single")}</option><option value="married">{t("employees.married")}</option><option value="divorced">{t("employees.divorced")}</option><option value="widowed">{t("employees.widowed")}</option>
                </select>
              </Field>
              <Field label={t("employees.profilePhoto")} full>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden flex-shrink-0 border border-theme-border">
                    {form.profileImage ? (
                      <img src={form.profileImage} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-blue-700 text-xl font-bold">
                        {(form.firstName?.[0] || '') + (form.lastName?.[0] || '')}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{t("employees.choosePhoto")}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                      />
                    </label>
                    {uploadingAvatar && (
                      <div className="text-xs text-theme-muted flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" /> Uploading…
                      </div>
                    )}
                    {form.profileImage && (
                      <button
                        type="button"
                        onClick={() => set('profileImage', '')}
                        className="block text-xs text-red-600 hover:underline"
                      >
                        Remove photo
                      </button>
                    )}
                    <p className="text-[11px] text-theme-muted">
                      {t("employees.photoHint")}
                    </p>
                  </div>
                </div>
              </Field>
            </div>
          )}

          {/* ADDRESS */}
          {tab === 'address' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-semibold text-theme-text mb-2">{t("employees.presentAddress")}</h4>
                <AddressBlock value={form.presentAddress} onChange={(k, v) => setAddr('presentAddress', k, v)} />
              </div>

              <label className="flex items-center gap-2 text-sm text-theme-text cursor-pointer">
                <input type="checkbox" checked={form.sameAsPresent} onChange={(e) => set('sameAsPresent', e.target.checked)} className="w-4 h-4" />{t("employees.sameAsPresent")}</label>

              {!form.sameAsPresent && (
                <div>
                  <h4 className="text-xs font-semibold text-theme-text mb-2">{t("employees.permanentAddress")}</h4>
                  <AddressBlock value={form.permanentAddress} onChange={(k, v) => setAddr('permanentAddress', k, v)} />
                </div>
              )}

              <div>
                <h4 className="text-xs font-semibold text-theme-text mb-2">{t("employees.emergencyContact")}</h4>
                <div className="grid grid-cols-3 gap-3">
                  <input placeholder={t("employees.name")} value={form.emergencyContact.name} onChange={(e) => setEC('name', e.target.value)} className={INPUT} />
                  <input placeholder={t("employees.relationship")} value={form.emergencyContact.relationship} onChange={(e) => setEC('relationship', e.target.value)} className={INPUT} />
                  <input placeholder={t("employees.phone")} value={form.emergencyContact.phone} onChange={(e) => setEC('phone', e.target.value)} className={INPUT} />
                </div>
              </div>
            </div>
          )}

          {/* JOB */}
          {tab === 'job' && (
            <div className="grid grid-cols-2 gap-4">
              <Field label={t("employees.department")}>
                <select value={form.department} onChange={(e) => set('department', e.target.value)} className={INPUT}>
                  <option value="">—</option>
                  {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </Field>
              <Field label={t("employees.designation")}><input value={form.designation} onChange={(e) => set('designation', e.target.value)} className={INPUT} /></Field>
              <Field label={t("employees.dateOfJoining")}><input type="date" value={form.dateOfJoining} onChange={(e) => set('dateOfJoining', e.target.value)} className={INPUT} /></Field>
              <Field label={t("employees.employmentType")}>
                <select value={form.employmentType} onChange={(e) => set('employmentType', e.target.value)} className={INPUT}>
                  {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t.replace('-', ' ')}</option>)}
                </select>
              </Field>
              <Field label={t("employees.workLocation")} full><input value={form.workLocation} onChange={(e) => set('workLocation', e.target.value)} className={INPUT} /></Field>
            </div>
          )}

          {/* SALARY */}
          {tab === 'salary' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-theme-text mb-1.5">Annual CTC (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.ctcAnnual}
                      onChange={(e) => set('ctcAnnual', e.target.value)}
                      className={INPUT}
                      placeholder={t("employees.ctcPlaceholder")}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={autoFillFromCtc}
                    disabled={!form.ctcAnnual || Number(form.ctcAnnual) <= 0}
                    className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-40"
                  >
                    Auto-fill components
                  </button>
                </div>
                <p className="text-[11px] text-blue-800/80">
                  Splits into 20% variable / 80% fixed, then Basic 40% of monthly, HRA 50% of Basic,
                  Conveyance ₹1,600, Medical ₹1,250, remainder as Special Allowance, PF 12% of Basic.
                  Edit any field below — totals recalculate live.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label={t("employees.basicInr")}><input type="number" min="0" value={form.basic} onChange={(e) => set('basic', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.hraInr")}><input type="number" min="0" value={form.hra} onChange={(e) => set('hra', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.conveyanceInr")}><input type="number" min="0" value={form.conveyance} onChange={(e) => set('conveyance', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.medicalInr")}><input type="number" min="0" value={form.medicalAllowance} onChange={(e) => set('medicalAllowance', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.specialInr")}><input type="number" min="0" value={form.specialAllowance} onChange={(e) => set('specialAllowance', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.otherAllowInr")}><input type="number" min="0" value={form.otherAllowances} onChange={(e) => set('otherAllowances', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.bonusInr")}><input type="number" min="0" value={form.bonus} onChange={(e) => set('bonus', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.incentiveInr")}><input type="number" min="0" value={form.incentive} onChange={(e) => set('incentive', e.target.value)} className={INPUT} /></Field>
              </div>

              <h4 className="text-xs font-semibold text-red-700 pt-3 border-t border-theme-border">{t("employees.deductions")}</h4>
              <div className="grid grid-cols-2 gap-4">
                <Field label={t("employees.pfInr")}><input type="number" min="0" value={form.pf} onChange={(e) => set('pf', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.esiInr")}><input type="number" min="0" value={form.esi} onChange={(e) => set('esi', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.profTaxInr")}><input type="number" min="0" value={form.professionalTax} onChange={(e) => set('professionalTax', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.incomeTaxInr")}><input type="number" min="0" value={form.incomeTax} onChange={(e) => set('incomeTax', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.loanInr")}><input type="number" min="0" value={form.loanDeduction} onChange={(e) => set('loanDeduction', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.advanceInr")}><input type="number" min="0" value={form.advanceDeduction} onChange={(e) => set('advanceDeduction', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.otherDedInr")} full><input type="number" min="0" value={form.otherDeductions} onChange={(e) => set('otherDeductions', e.target.value)} className={INPUT} /></Field>
              </div>

              <Field label={t("employees.annualCtcInr")} full><input type="number" min="0" value={form.ctcAnnual} onChange={(e) => set('ctcAnnual', e.target.value)} className={INPUT} /></Field>

              {/* Live preview */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                <div className="text-xs font-semibold text-blue-800 mb-2">{t("employees.monthlyPreview")}</div>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-blue-700/70">{t("employees.gross")}</div>
                    <div className="font-bold text-blue-900 flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5" />{preview.gross.toLocaleString('en-IN')}</div>
                  </div>
                  <div>
                    <div className="text-xs text-blue-700/70">{t("employees.deductions")}</div>
                    <div className="font-bold text-blue-900 flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5" />{preview.ded.toLocaleString('en-IN')}</div>
                  </div>
                  <div>
                    <div className="text-xs text-blue-700/70">{t("employees.netPay")}</div>
                    <div className="font-bold text-blue-900 flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5" />{preview.net.toLocaleString('en-IN')}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* BANK & DOCS */}
          {tab === 'bank' && (
            <div className="space-y-4">
              <h4 className="text-xs font-semibold text-theme-text">{t("employees.bankDetails")}</h4>
              <div className="grid grid-cols-2 gap-4">
                <Field label={t("employees.accountHolder")}><input value={form.accountHolder} onChange={(e) => set('accountHolder', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.accountNumber")}><input value={form.accountNumber} onChange={(e) => set('accountNumber', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.ifsc")}><input value={form.ifsc} onChange={(e) => set('ifsc', e.target.value.toUpperCase())} className={`${INPUT} font-mono`} /></Field>
                <Field label={t("employees.bankName")}><input value={form.bankName} onChange={(e) => set('bankName', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.branch")}><input value={form.branchName} onChange={(e) => set('branchName', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.accountType")}>
                  <select value={form.accountType} onChange={(e) => set('accountType', e.target.value)} className={INPUT}>
                    <option value="savings">{t("employees.savings")}</option>
                    <option value="current">{t("employees.current")}</option>
                  </select>
                </Field>
              </div>

              <h4 className="text-xs font-semibold text-theme-text pt-3 border-t border-theme-border">{t("employees.compliance")}</h4>
              <div className="grid grid-cols-2 gap-4">
                <Field label={t("employees.pan")}><input value={form.panNumber} onChange={(e) => set('panNumber', e.target.value.toUpperCase())} className={`${INPUT} font-mono`} /></Field>
                <Field label={t("employees.aadhar")}><input value={form.aadharNumber} onChange={(e) => set('aadharNumber', e.target.value)} className={`${INPUT} font-mono`} /></Field>
                <Field label={t("employees.pfNumber")}><input value={form.pfNumber} onChange={(e) => set('pfNumber', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.esiNumber")}><input value={form.esiNumber} onChange={(e) => set('esiNumber', e.target.value)} className={INPUT} /></Field>
                <Field label={t("employees.uan")} full><input value={form.uanNumber} onChange={(e) => set('uanNumber', e.target.value)} className={INPUT} /></Field>
              </div>
            </div>
          )}

          {/* EDUCATION */}
          {tab === 'education' && (
            <div className="space-y-3">
              {form.education.length === 0 && (
                <div className="py-8 text-center border border-dashed border-theme-border rounded-lg">
                  <GraduationCap className="w-8 h-8 text-theme-muted mx-auto mb-2 opacity-50" />
                  <p className="text-xs text-theme-muted mb-3">{t("employees.noEducation")}</p>
                  <button type="button" onClick={addEdu} className="text-xs font-semibold text-blue-600">
                    + Add first entry
                  </button>
                </div>
              )}

              {form.education.map((row, i) => (
                <div key={i} className="rounded-xl border border-theme-border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-theme-text">Entry {i + 1}</span>
                    <button type="button" onClick={() => removeEdu(i)} className="text-theme-muted hover:text-red-600 p-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder={t("employees.degreePlaceholder")} value={row.degree} onChange={(e) => setEdu(i, 'degree', e.target.value)} className={INPUT} />
                    <input placeholder={t("employees.institution")} value={row.institution} onChange={(e) => setEdu(i, 'institution', e.target.value)} className={INPUT} />
                    <input placeholder={t("employees.fieldPlaceholder")} value={row.fieldOfStudy} onChange={(e) => setEdu(i, 'fieldOfStudy', e.target.value)} className={INPUT} />
                    <input placeholder={t("employees.gradePlaceholder")} value={row.grade} onChange={(e) => setEdu(i, 'grade', e.target.value)} className={INPUT} />
                    <input type="number" placeholder={t("employees.startYear")} value={row.startYear} onChange={(e) => setEdu(i, 'startYear', e.target.value)} className={INPUT} />
                    <input type="number" placeholder={t("employees.endYear")} value={row.endYear} onChange={(e) => setEdu(i, 'endYear', e.target.value)} className={INPUT} />
                  </div>
                </div>
              ))}

              {form.education.length > 0 && (
                <button type="button" onClick={addEdu} className="w-full py-2 text-xs font-semibold text-blue-600 border border-dashed border-blue-200 rounded-lg hover:bg-blue-50">
                  + Add another entry
                </button>
              )}
            </div>
          )}

          {/* DOCUMENTS */}
          {tab === 'documents' && (
            <div className="space-y-4">
              {!isEdit ? (
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  Save the employee first, then come back to upload documents.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-3 p-4 rounded-lg border border-theme-border bg-background-alt">
                    <select value={docType} onChange={(e) => setDocType(e.target.value)} className={`${INPUT} w-auto`}>
                      {DOC_TYPE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg cursor-pointer">
                      {uploadingDoc ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      {uploadingDoc ? 'Uploading…' : 'Upload document'}
                      <input
                        type="file"
                        accept="image/*,application/pdf,.doc,.docx"
                        className="hidden"
                        onChange={handleDocUpload}
                        disabled={uploadingDoc}
                      />
                    </label>
                    <span className="text-[11px] text-theme-muted">PDF, image, or Word — up to 10 MB</span>
                  </div>

                  {documents.length === 0 ? (
                    <div className="py-8 text-center border border-dashed border-theme-border rounded-lg">
                      <FileText className="w-8 h-8 text-theme-muted mx-auto mb-2 opacity-50" />
                      <p className="text-xs text-theme-muted">{t("employees.noDocuments")}</p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-theme-border border border-theme-border rounded-lg overflow-hidden">
                      {documents.map((d) => (
                        <li key={d._id} className="px-4 py-3 flex items-center gap-3">
                          <FileText className="w-4 h-4 text-theme-muted flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-theme-text capitalize">
                              {(d.type || 'document').replace('_', ' ')}
                            </div>
                            <div className="text-[11px] text-theme-muted truncate">
                              {d.fileName || ''} {d.uploadedAt ? '· ' + new Date(d.uploadedAt).toLocaleDateString('en-IN') : ''}
                            </div>
                          </div>
                          <a
                            href={d.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-blue-600 hover:underline"
                          >
                            View
                          </a>
                          <button
                            type="button"
                            onClick={() => removeDoc(d._id)}
                            className="p-1 text-theme-muted hover:text-red-600"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}

          {/* LOGIN */}
          {tab === 'login' && (
            <div className="space-y-4">
              {!isEdit && (
                <label className="flex items-start gap-3 p-3 rounded-lg border border-theme-border bg-background-alt cursor-pointer">
                  <input type="checkbox" checked={createLogin} onChange={(e) => setCreateLogin(e.target.checked)} className="mt-0.5 w-4 h-4" />
                  <span className="text-xs text-theme-text">
                    <span className="font-semibold block mb-0.5">{t("employees.createLogin")}</span>
                    <span className="text-theme-muted">{t("employees.loginHint")}</span>
                  </span>
                </label>
              )}

              {!isEdit && createLogin && (
                <>
                  <Field label={t("employees.loginEmailStar")}>
                    <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="employee@company.com" className={INPUT} />
                  </Field>
                  <Field label={t("employees.tempPasswordStar")}>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input type={showPw ? 'text' : 'password'} value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder={t("employees.pwPlaceholder")} className={`${INPUT} pr-10`} />
                        <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-theme-muted" tabIndex={-1}>
                          {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <button type="button" onClick={() => { setLoginPassword(generatePassword()); setShowPw(true); }} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg whitespace-nowrap">
                        <RefreshCw className="w-3.5 h-3.5" />{t("employees.generate")}</button>
                    </div>
                  </Field>
                </>
              )}

              <Field label={t("employees.role")}>
                <select value={loginRole} onChange={(e) => setLoginRole(e.target.value)} className={INPUT} style={{ colorScheme: "light" }}>
                  {ROLE_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </Field>

              {isEdit && (
                <p className="text-xs text-theme-muted">
                  Role changes take effect on the user's next login.
                </p>
              )}
            </div>
          )}

          {tab === 'status' && (
            <div className="space-y-4">
              <Field label={t("employees.employmentStatus")} full>
                <select value={form.status} onChange={(e) => set('status', e.target.value)} className={INPUT}>
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{t(`employees.status${s.replace(/_/g,"").replace(/^./,c=>c.toUpperCase())}`)}</option>)}
                </select>
              </Field>
              {(form.status === 'resigned' || form.status === 'terminated') && (
                <Field label={t("employees.dateOfExit")} full>
                  <input type="date" value={form.dateOfExit} onChange={(e) => set('dateOfExit', e.target.value)} className={INPUT} />
                </Field>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-theme-border flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">{t("employees.cancel")}</button>
          <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50">
            {saving ? t("employees.saving") : isEdit ? t("employees.save") : t("employees.create")}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function defaultAddr(a) {
  return {
    line1: a?.line1 || '',
    line2: a?.line2 || '',
    city: a?.city || '',
    state: a?.state || '',
    pincode: a?.pincode || '',
    country: a?.country || 'India',
  };
}

function AddressBlock({ value, onChange }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  return (
    <div className="grid grid-cols-2 gap-3">
      <input placeholder={t("employees.line1")} value={value.line1} onChange={(e) => onChange('line1', e.target.value)} className={INPUT} />
      <input placeholder={t("employees.line2")} value={value.line2} onChange={(e) => onChange('line2', e.target.value)} className={INPUT} />
      <input placeholder={t("employees.city")} value={value.city} onChange={(e) => onChange('city', e.target.value)} className={INPUT} />
      <input placeholder={t("employees.state")} value={value.state} onChange={(e) => onChange('state', e.target.value)} className={INPUT} />
      <input placeholder={t("employees.pincode")} value={value.pincode} onChange={(e) => onChange('pincode', e.target.value)} className={INPUT} />
      <input placeholder={t("employees.country")} value={value.country} onChange={(e) => onChange('country', e.target.value)} className={INPUT} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Confirm delete + Credentials
// ════════════════════════════════════════════════════════════════════
function ConfirmDeleteModal({ employee, onClose, onConfirmed }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const handleDelete = async () => {
    setBusy(true); setError(null);
    try { await hrmsApi.deleteEmployee(employee._id); onConfirmed(); }
    catch (err) { setError(err?.response?.data?.message || 'Failed to delete'); setBusy(false); }
  };
  return (
    <Modal onClose={onClose} title="Delete employee" maxWidth="max-w-md">
      <div className="p-6">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
            <Trash2 className="w-5 h-5 text-red-600" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-theme-text">{t("employees.deleteConfirm", { name: `${employee.firstName} ${employee.lastName}` })}</p>
            <p className="text-xs text-theme-muted mt-1">Soft delete — data can be restored by an admin.</p>
          </div>
        </div>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      </div>
      <div className="px-6 py-4 border-t border-theme-border flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">{t("employees.cancel")}</button>
        <button onClick={handleDelete} disabled={busy} className="px-4 py-2 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg disabled:opacity-50">
          {busy ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}

function CredentialsModal({ creds, onClose }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPw, setCopiedPw] = useState(false);
  const copy = async (text, which) => {
    try { await navigator.clipboard.writeText(text); if (which === 'email') { setCopiedEmail(true); setTimeout(() => setCopiedEmail(false), 1500); } else { setCopiedPw(true); setTimeout(() => setCopiedPw(false), 1500); } } catch {}
  };
  return (
    <Modal onClose={onClose} title="Employee created" maxWidth="max-w-lg">
      <div className="p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-theme-text">{t("employees.loginCreated")}</p>
            <p className="text-xs text-theme-muted mt-0.5">Share these credentials with the new joiner. They will not be shown again.</p>
          </div>
        </div>
        <div className="space-y-3">
          <CredRow label={t("employees.loginEmail")} value={creds.email} copied={copiedEmail} onCopy={() => copy(creds.email, 'email')} />
          <CredRow label={t("employees.tempPassword")} value={creds.password} copied={copiedPw} onCopy={() => copy(creds.password, 'pw')} mono />
        </div>
        <div className="flex gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>Save this now — it cannot be retrieved later.</span>
        </div>
      </div>
      <div className="px-6 py-4 border-t border-theme-border flex justify-end">
        <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg">{t("employees.done")}</button>
      </div>
    </Modal>
  );
}

function CredRow({ label, value, copied, onCopy, mono }) {
  return (
    <div>
      <div className="text-xs font-semibold text-theme-muted mb-1">{label}</div>
      <div className="flex items-center gap-2">
        <div className={`flex-1 px-3 py-2 bg-background-alt border border-theme-border rounded-lg text-sm text-theme-text truncate ${mono ? 'font-mono' : ''}`}>{value}</div>
        <button type="button" onClick={onCopy} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg">
          {copied ? <><Check className="w-3.5 h-3.5" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
        </button>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Primitives
// ════════════════════════════════════════════════════════════════════
function Field({ label, children, full }) {
  return (
    <label className={`block ${full ? 'col-span-2' : ''}`}>
      <span className="block text-xs font-semibold text-theme-text mb-1.5">{label}</span>
      {children}
    </label>
  );
}

function Modal({ children, onClose, title, maxWidth = 'max-w-2xl' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
      <div className={`relative w-full ${maxWidth} bg-background rounded-2xl shadow-2xl border border-theme-border overflow-hidden pointer-events-auto`}>
        <div className="px-6 py-4 border-b border-theme-border/50 flex items-center justify-between">
          <h3 className="text-base font-semibold text-theme-text">{title}</h3>
          <button onClick={onClose} className="text-theme-muted hover:text-theme-text p-1 rounded-md hover:bg-background-alt">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
