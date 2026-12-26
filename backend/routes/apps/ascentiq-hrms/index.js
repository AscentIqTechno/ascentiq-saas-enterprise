import { Router } from 'express';
import hrmsAuthRoutes from './auth.routes.js';
import uploadRoutes from './upload.routes.js';
import { verifyHrmsAuth, requireHrmsAdmin, requireHrmsViewer, requireHrmsWrite, requireHrmsFinance, requireHrmsHr } from '../../../middleware/hrmsAuth.js';
import { enforceSubscription } from '../../../middleware/enforceSubscription.js';
import { requireApp } from '../../../middleware/requireApp.js';
import { uploadSingle } from '../../../middleware/upload.js';

import {
  listEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee,
  getNextEmployeeId, getEmployeeStats,
} from '../../../controllers/apps/ascentiq-hrms/employeeController.js';
import {
  listDepartments, getDepartment, createDepartment, updateDepartment, deleteDepartment,
} from '../../../controllers/apps/ascentiq-hrms/departmentController.js';
import {
  listAttendance, getAttendance, markAttendance, bulkMarkAttendance,
  updateAttendance, deleteAttendance, getEmployeeMonth, getMyAttendance, punchIn, punchOut, getMyToday, submitCorrection, listMyCorrections, listCorrections, approveCorrection, rejectCorrection,
} from '../../../controllers/apps/ascentiq-hrms/attendanceController.js';
import {
  listLeaves, createLeave, approveLeave, rejectLeave, deleteLeave, listMyLeaves, createMyLeave,
} from '../../../controllers/apps/ascentiq-hrms/leaveController.js';
import {
  listPayrolls, getPayroll, createPayroll, processPayroll, approvePayroll, deletePayroll,
} from '../../../controllers/apps/ascentiq-hrms/payrollController.js';
import {
  listSlips, getSlip, markPaid, deleteSlip, getMySlips, payViaRazorpayX, paySlipsBulk, generatePayslipPdf, listPayouts, retryPayout,
} from '../../../controllers/apps/ascentiq-hrms/salarySlipController.js';
import {
  getSettings, updateSettings, getPayoutGateway, updatePayoutGateway, testPayoutConnection,
  uploadCompanyLogo, deleteCompanyLogo,
} from '../../../controllers/apps/ascentiq-hrms/settingController.js';
import { getDashboardStats } from '../../../controllers/apps/ascentiq-hrms/dashboardController.js';
import { getReport } from '../../../controllers/apps/ascentiq-hrms/reportController.js';

const router = Router();

// ═══ HRMS Auth (public — no verifyAuth) ═══
router.use('/auth', hrmsAuthRoutes);

// ═══ Protected routes ═══
router.use(verifyHrmsAuth);
router.use(requireApp('ascentiq-hrms'));
router.use(enforceSubscription('ascentiq-hrms'));

// ═══ UPLOADS — avatar + documents ═══
router.use('/upload', uploadRoutes);

// ═══ DASHBOARD ═══
router.get('/dashboard',
  /* #swagger.tags = ['HRMS - Dashboard'] */
  /* #swagger.summary = 'HRMS dashboard stats' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  getDashboardStats
);

// ═══ EMPLOYEES ═══
router.get('/employees',
  /* #swagger.tags = ['HRMS - Employees'] */
  /* #swagger.summary = 'List employees' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  listEmployees
);

router.get('/employees/stats',
  /* #swagger.tags = ['HRMS - Employees'] */
  /* #swagger.summary = 'Employee status counts' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  getEmployeeStats
);

router.get('/employees/next-id',
  /* #swagger.tags = ['HRMS - Employees'] */
  /* #swagger.summary = 'Get next employee ID' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  getNextEmployeeId
);

router.get('/employees/:id',
  /* #swagger.tags = ['HRMS - Employees'] */
  /* #swagger.summary = 'Get employee details' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  getEmployee
);

router.post('/employees',
  /* #swagger.tags = ['HRMS - Employees'] */
  /* #swagger.summary = 'Create employee' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, createEmployee
);

router.patch('/employees/:id',
  /* #swagger.tags = ['HRMS - Employees'] */
  /* #swagger.summary = 'Update employee' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, updateEmployee
);

router.delete('/employees/:id',
  /* #swagger.tags = ['HRMS - Employees'] */
  /* #swagger.summary = 'Delete employee' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, deleteEmployee
);

// ═══ DEPARTMENTS ═══
router.get('/departments',
  /* #swagger.tags = ['HRMS - Departments'] */
  /* #swagger.summary = 'List departments' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  listDepartments
);

router.get('/departments/:id',
  /* #swagger.tags = ['HRMS - Departments'] */
  /* #swagger.summary = 'Get department' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  getDepartment
);

router.post('/departments',
  /* #swagger.tags = ['HRMS - Departments'] */
  /* #swagger.summary = 'Create department' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, createDepartment
);

router.patch('/departments/:id',
  /* #swagger.tags = ['HRMS - Departments'] */
  /* #swagger.summary = 'Update department' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, updateDepartment
);

router.delete('/departments/:id',
  /* #swagger.tags = ['HRMS - Departments'] */
  /* #swagger.summary = 'Delete department' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, deleteDepartment
);

// ═══ ATTENDANCE ═══
router.get('/attendance',
  /* #swagger.tags = ['HRMS - Attendance'] */
  /* #swagger.summary = 'List attendance records' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  listAttendance
);

router.get('/attendance/employee/:employeeId/month/:month',
  /* #swagger.tags = ['HRMS - Attendance'] */
  /* #swagger.summary = 'Employee monthly attendance' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  getEmployeeMonth
);

router.get('/attendance/me/today', getMyToday);
router.post('/attendance/punch-in', punchIn);
router.post('/attendance/punch-out', punchOut);
router.get('/attendance/me', getMyAttendance);
router.post('/attendance/correction', submitCorrection);
router.get('/attendance/correction/me', listMyCorrections);
router.get('/attendance/correction', listCorrections);
router.post('/attendance/correction/:id/approve', requireHrmsAdmin, approveCorrection);
router.post('/attendance/correction/:id/reject', requireHrmsAdmin, rejectCorrection);
router.get('/attendance/:id',
  /* #swagger.tags = ['HRMS - Attendance'] */
  /* #swagger.summary = 'Get attendance record' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  getAttendance
);

router.post('/attendance',
  /* #swagger.tags = ['HRMS - Attendance'] */
  /* #swagger.summary = 'Mark attendance' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsWrite, markAttendance
);

router.post('/attendance/bulk',
  /* #swagger.tags = ['HRMS - Attendance'] */
  /* #swagger.summary = 'Bulk mark attendance' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsWrite, bulkMarkAttendance
);

router.patch('/attendance/:id',
  /* #swagger.tags = ['HRMS - Attendance'] */
  /* #swagger.summary = 'Update attendance' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsWrite, updateAttendance
);

router.delete('/attendance/:id',
  /* #swagger.tags = ['HRMS - Attendance'] */
  /* #swagger.summary = 'Delete attendance' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, deleteAttendance
);

// ═══ LEAVES ═══
router.get('/leaves',
  /* #swagger.tags = ['HRMS - Leaves'] */
  /* #swagger.summary = 'List leave requests' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  listLeaves
);

router.post('/leaves',
  /* #swagger.tags = ['HRMS - Leaves'] */
  /* #swagger.summary = 'Submit leave request' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  createLeave
);

router.get('/leaves/me', listMyLeaves);
router.post('/leaves/me', createMyLeave);
router.patch('/leaves/:id/approve',
  /* #swagger.tags = ['HRMS - Leaves'] */
  /* #swagger.summary = 'Approve leave' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsWrite, approveLeave
);

router.patch('/leaves/:id/reject',
  /* #swagger.tags = ['HRMS - Leaves'] */
  /* #swagger.summary = 'Reject leave' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsWrite, rejectLeave
);

router.delete('/leaves/:id',
  /* #swagger.tags = ['HRMS - Leaves'] */
  /* #swagger.summary = 'Delete leave request' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, deleteLeave
);

// ═══ PAYROLL ═══
router.get('/payrolls',
  /* #swagger.tags = ['HRMS - Payroll'] */
  /* #swagger.summary = 'List payrolls' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  listPayrolls
);

router.get('/payrolls/:id',
  /* #swagger.tags = ['HRMS - Payroll'] */
  /* #swagger.summary = 'Get payroll with slips' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  getPayroll
);

router.post('/payrolls',
  /* #swagger.tags = ['HRMS - Payroll'] */
  /* #swagger.summary = 'Create payroll draft' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, createPayroll
);

router.post('/payrolls/:id/process',
  /* #swagger.tags = ['HRMS - Payroll'] */
  /* #swagger.summary = 'Process payroll (auto-generate slips)' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, processPayroll
);

router.post('/payrolls/:id/approve',
  /* #swagger.tags = ['HRMS - Payroll'] */
  /* #swagger.summary = 'Approve payroll' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, approvePayroll
);

router.delete('/payrolls/:id',
  /* #swagger.tags = ['HRMS - Payroll'] */
  /* #swagger.summary = 'Delete payroll' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, deletePayroll
);

// ═══ SALARY SLIPS ═══
router.get('/salary-slips',
  /* #swagger.tags = ['HRMS - Salary Slips'] */
  /* #swagger.summary = 'List salary slips' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  listSlips
);

router.get('/salary-slips/me', getMySlips);

router.post('/salary-slips/:id/pay',
  /* #swagger.tags = ['HRMS - Salary Slips'] */
  /* #swagger.summary = 'Pay salary slip via RazorpayX' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, payViaRazorpayX
);

router.post('/salary-slips/pay-bulk',
  /* #swagger.tags = ['HRMS - Salary Slips'] */
  /* #swagger.summary = 'Bulk pay multiple salary slips via RazorpayX' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, paySlipsBulk
);
router.get('/salary-slips/payouts', requireHrmsViewer, listPayouts);

router.post('/salary-slips/:id/retry-payout', requireHrmsFinance, retryPayout);

router.get('/salary-slips/:id/pdf', generatePayslipPdf);

router.get('/salary-slips/:id',
  /* #swagger.tags = ['HRMS - Salary Slips'] */
  /* #swagger.summary = 'Get salary slip' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  getSlip
);

router.patch('/salary-slips/:id/paid',
  /* #swagger.tags = ['HRMS - Salary Slips'] */
  /* #swagger.summary = 'Mark slip as paid' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, markPaid
);

router.delete('/salary-slips/:id',
  /* #swagger.tags = ['HRMS - Salary Slips'] */
  /* #swagger.summary = 'Delete salary slip' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, deleteSlip
);

// ═══ SETTINGS ═══
router.get('/settings',
  /* #swagger.tags = ['HRMS - Settings'] */
  /* #swagger.summary = 'Get HRMS settings' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  getSettings
);

router.patch('/settings',
  /* #swagger.tags = ['HRMS - Settings'] */
  /* #swagger.summary = 'Update HRMS settings' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, updateSettings
);


// ═══ SETTINGS — Payout gateway ═══
router.get('/settings/payout',
  /* #swagger.tags = ['HRMS - Settings'] */
  /* #swagger.summary = 'Get payout gateway settings' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, getPayoutGateway
);

router.put('/settings/payout',
  /* #swagger.tags = ['HRMS - Settings'] */
  /* #swagger.summary = 'Save payout gateway settings' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, updatePayoutGateway
);

router.post('/settings/payout/test',
  /* #swagger.tags = ['HRMS - Settings'] */
  /* #swagger.summary = 'Test payout gateway connection' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  requireHrmsAdmin, testPayoutConnection
);
// ═══ REPORTS ═══
router.get('/reports/:reportId', requireHrmsViewer, getReport);

// ═══ SETTINGS — Company logo ═══
router.post('/settings/logo', verifyHrmsAuth, requireHrmsAdmin, uploadSingle('file', 3), uploadCompanyLogo);
router.delete('/settings/logo', verifyHrmsAuth, requireHrmsAdmin, deleteCompanyLogo);

export default router;
