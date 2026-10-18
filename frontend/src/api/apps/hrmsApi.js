import hrmsClient, { unwrap } from './hrmsClient.js';

export const hrmsApi = {
  // ═══ Dashboard ═══
  getDashboard: () => unwrap(hrmsClient.get('/apps/hrms/dashboard')),

  // ═══ Employees ═══
  listEmployees: (params = {}) => unwrap(hrmsClient.get('/apps/hrms/employees', { params })),
  getEmployeeStats: () => unwrap(hrmsClient.get('/apps/hrms/employees/stats')),
  getNextEmployeeId: () => unwrap(hrmsClient.get('/apps/hrms/employees/next-id')),
  getEmployee: (id) => unwrap(hrmsClient.get(`/apps/hrms/employees/${id}`)),
  createEmployee: (payload) => unwrap(hrmsClient.post('/apps/hrms/employees', payload)),
  updateEmployee: (id, payload) => unwrap(hrmsClient.patch(`/apps/hrms/employees/${id}`, payload)),
  deleteEmployee: (id) => unwrap(hrmsClient.delete(`/apps/hrms/employees/${id}`)),

  // ═══ Departments ═══
  listDepartments: (params = {}) => unwrap(hrmsClient.get('/apps/hrms/departments', { params })),
  getDepartment: (id) => unwrap(hrmsClient.get(`/apps/hrms/departments/${id}`)),
  createDepartment: (payload) => unwrap(hrmsClient.post('/apps/hrms/departments', payload)),
  updateDepartment: (id, payload) => unwrap(hrmsClient.patch(`/apps/hrms/departments/${id}`, payload)),
  deleteDepartment: (id) => unwrap(hrmsClient.delete(`/apps/hrms/departments/${id}`)),

  // ═══ Attendance ═══
  listAttendance: (params = {}) => unwrap(hrmsClient.get('/apps/hrms/attendance', { params })),
  getAttendance: (id) => unwrap(hrmsClient.get(`/apps/hrms/attendance/${id}`)),
  getEmployeeMonth: (employeeId, month) =>
    unwrap(hrmsClient.get(`/apps/hrms/attendance/employee/${employeeId}/month/${month}`)),
  markAttendance: (payload) => unwrap(hrmsClient.post('/apps/hrms/attendance', payload)),
  bulkMarkAttendance: (payload) => unwrap(hrmsClient.post('/apps/hrms/attendance/bulk', payload)),
  updateAttendance: (id, payload) => unwrap(hrmsClient.patch(`/apps/hrms/attendance/${id}`, payload)),
  deleteAttendance: (id) => unwrap(hrmsClient.delete(`/apps/hrms/attendance/${id}`)),

  // ═══ Leaves ═══
  listLeaves: (params = {}) => unwrap(hrmsClient.get('/apps/hrms/leaves', { params })),
  createLeave: (payload) => unwrap(hrmsClient.post('/apps/hrms/leaves', payload)),
  approveLeave: (id) => unwrap(hrmsClient.patch(`/apps/hrms/leaves/${id}/approve`)),
  rejectLeave: (id, reason) => unwrap(hrmsClient.patch(`/apps/hrms/leaves/${id}/reject`, { reason })),
  deleteLeave: (id) => unwrap(hrmsClient.delete(`/apps/hrms/leaves/${id}`)),

  // ═══ Payroll ═══
  listPayrolls: (params = {}) => unwrap(hrmsClient.get('/apps/hrms/payrolls', { params })),
  getPayroll: (id) => unwrap(hrmsClient.get(`/apps/hrms/payrolls/${id}`)),
  createPayroll: (payload) => unwrap(hrmsClient.post('/apps/hrms/payrolls', payload)),
  processPayroll: (id) => unwrap(hrmsClient.post(`/apps/hrms/payrolls/${id}/process`)),
  approvePayroll: (id) => unwrap(hrmsClient.post(`/apps/hrms/payrolls/${id}/approve`)),
  deletePayroll: (id) => unwrap(hrmsClient.delete(`/apps/hrms/payrolls/${id}`)),

  // ═══ Salary Slips ═══
  listSalarySlips: (params = {}) => unwrap(hrmsClient.get('/apps/hrms/salary-slips', { params })),
  getSalarySlip: (id) => unwrap(hrmsClient.get(`/apps/hrms/salary-slips/${id}`)),
  markSlipPaid: (id, payload = {}) =>
    unwrap(hrmsClient.patch(`/apps/hrms/salary-slips/${id}/paid`, payload)),
  deleteSalarySlip: (id) => unwrap(hrmsClient.delete(`/apps/hrms/salary-slips/${id}`)),

  // ═══ Settings ═══
  getSettings: () => unwrap(hrmsClient.get('/apps/hrms/settings')),
  updateSettings: (payload) => unwrap(hrmsClient.patch('/apps/hrms/settings', payload)),
};

export default hrmsApi;

// ═══ ESS (Employee Self-Service) ═══
// Appended — these use the /me endpoints that return only the logged-in user's data
const _essApi = {
  getMyAttendance: (params = {}) => unwrap(hrmsClient.get('/apps/hrms/attendance/me', { params })),
  listMyLeaves:    (params = {}) => unwrap(hrmsClient.get('/apps/hrms/leaves/me', { params })),
  createMyLeave:   (payload)     => unwrap(hrmsClient.post('/apps/hrms/leaves/me', payload)),
  getMySlips:      (params = {}) => unwrap(hrmsClient.get('/apps/hrms/salary-slips/me', { params })),
  changePassword:  (payload)     => unwrap(hrmsClient.patch('/apps/hrms/auth/password', payload)),
  updateMe:        (payload)     => unwrap(hrmsClient.patch('/apps/hrms/auth/me', payload)),
  getMe:           ()            => unwrap(hrmsClient.get('/apps/hrms/auth/me')),
};

// Merge into the default export
Object.assign(hrmsApi, _essApi);

const _punchApi = {
  punchIn:    () => unwrap(hrmsClient.post('/apps/hrms/attendance/punch-in')),
  punchOut:   () => unwrap(hrmsClient.post('/apps/hrms/attendance/punch-out')),
  getMyToday: () => unwrap(hrmsClient.get('/apps/hrms/attendance/me/today')),
};

Object.assign(hrmsApi, _punchApi);

const _correctionApi = {
  submitCorrection:  (payload)    => unwrap(hrmsClient.post('/apps/hrms/attendance/correction', payload)),
  listMyCorrections: (params = {}) => unwrap(hrmsClient.get('/apps/hrms/attendance/correction/me', { params })),
  listCorrections:   (params = {}) => unwrap(hrmsClient.get('/apps/hrms/attendance/correction', { params })),
  approveCorrection: (id)         => unwrap(hrmsClient.post(`/apps/hrms/attendance/correction/${id}/approve`)),
  rejectCorrection:  (id, payload) => unwrap(hrmsClient.post(`/apps/hrms/attendance/correction/${id}/reject`, payload)),
};

Object.assign(hrmsApi, _correctionApi);

// ═══ Settings — Payout gateway ═══
const _payoutGatewayApi = {
  getPayoutGateway:     ()         => unwrap(hrmsClient.get('/apps/hrms/settings/payout')),
  updatePayoutGateway:  (payload)  => unwrap(hrmsClient.put('/apps/hrms/settings/payout', payload)),
  testPayoutConnection: ()         => unwrap(hrmsClient.post('/apps/hrms/settings/payout/test')),
};

Object.assign(hrmsApi, _payoutGatewayApi);

// ═══ RazorpayX payout ═══
const _payoutApi = {
  paySlipViaRazorpayx: (id, payload = {}) =>
    unwrap(hrmsClient.post(`/apps/hrms/salary-slips/${id}/pay`, payload)),
};

Object.assign(hrmsApi, _payoutApi);

// ═══ Bulk payout ═══
const _bulkPayoutApi = {
  paySlipsBulk: (ids) =>
    unwrap(hrmsClient.post('/apps/hrms/salary-slips/pay-bulk', { ids })),

};

Object.assign(hrmsApi, _bulkPayoutApi);

// ═══ HRMS Users — role management ═══
const _userApi = {
  updateUserRole: (userId, role) =>
    unwrap(hrmsClient.patch(`/apps/hrms/auth/users/${userId}/role`, { role })),
};

// ═══ Uploads — avatars ═══
const _avatarApi = {
  uploadMyAvatar: (formData) =>
    unwrap(hrmsClient.post('/apps/hrms/upload/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })),
  deleteMyAvatar: () =>
    unwrap(hrmsClient.delete('/apps/hrms/upload/avatar')),
  uploadEmployeeAvatar: (employeeId, formData) =>
    unwrap(hrmsClient.post(`/apps/hrms/upload/employee/${employeeId}/avatar`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })),
};

Object.assign(hrmsApi, _userApi, _avatarApi);

// ═══ Uploads — documents ═══
const _docApi = {
  uploadEmployeeDoc: (employeeId, formData) =>
    unwrap(hrmsClient.post(`/apps/hrms/upload/employee/${employeeId}/document`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })),
  deleteEmployeeDoc: (employeeId, docId) =>
    unwrap(hrmsClient.delete(`/apps/hrms/upload/employee/${employeeId}/document/${docId}`)),
  uploadEmployeeDocument: (employeeId, formData) =>
    unwrap(hrmsClient.post(`/apps/hrms/upload/employee/${employeeId}/document`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })),
  deleteEmployeeDocument: (employeeId, docId) =>
    unwrap(hrmsClient.delete(`/apps/hrms/upload/employee/${employeeId}/document/${docId}`)),
};

Object.assign(hrmsApi, _docApi);


// ═══ Payslip PDF ═══
export const downloadPayslipPdf = async (id, filename) => {
  const token = localStorage.getItem('hrms_token');
  const base = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
  const res = await fetch(`${base}/apps/hrms/salary-slips/${id}/pdf`, {
    headers: { Authorization: 'Bearer ' + token },
  });
  if (!res.ok) throw new Error('Download failed');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = (filename || 'payslip') + '.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

const _pdfApi = {
  downloadPayslip: (id, filename) => downloadPayslipPdf(id, filename),
};
Object.assign(hrmsApi, _pdfApi);

// ═══ Payouts — audit trail ═══
const _payoutsListApi = {
  listPayouts: (params = {}) => unwrap(hrmsClient.get('/apps/hrms/salary-slips/payouts', { params })),
};
Object.assign(hrmsApi, _payoutsListApi);


const _retryApi = {
  retryPayout: (id) => unwrap(hrmsClient.post(`/apps/hrms/salary-slips/${id}/retry-payout`)),
};
Object.assign(hrmsApi, _retryApi);


// ═══ Company logo ═══
const _companyLogoApi = {
  uploadCompanyLogo: (formData) =>
    unwrap(hrmsClient.post('/apps/hrms/settings/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })),
  deleteCompanyLogo: () =>
    unwrap(hrmsClient.delete('/apps/hrms/settings/logo')),
};
Object.assign(hrmsApi, _companyLogoApi);
