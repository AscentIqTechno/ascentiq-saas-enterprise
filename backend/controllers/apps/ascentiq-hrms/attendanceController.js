import { resolveModel } from '../../../services/tenant/resolveModel.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { ok, created, fail, paginated } from '../../../utils/apiResponse.js';
import { getPagination, getSort } from '../../../utils/pagination.js';
import { Attendance as BaseAttendance } from '../../../models/apps/ascentiq-hrms/Attendance.js';
import { Employee as BaseEmployee } from '../../../models/apps/ascentiq-hrms/Employee.js';

const getTenantId = (req) => req.hrmsUser?.tenantId || req.hrmsTenantId;

const toDateKey = (date) => {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const listAttendance = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { page, limit, skip } = getPagination(req.query);
  const sort = getSort(req.query.sort, { date: -1 });

  const filter = { tenantId, isActive: true };
  if (req.query.employee) filter.employee = req.query.employee;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.fromDate || req.query.toDate) {
    filter.date = {};
    if (req.query.fromDate) filter.date.$gte = new Date(req.query.fromDate);
    if (req.query.toDate) filter.date.$lte = new Date(req.query.toDate);
  }
  if (req.query.month) filter.dateKey = { $regex: `^${req.query.month}` };

  const [items, total] = await Promise.all([
    Attendance.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('employee', 'firstName lastName employeeId')
      .populate('markedBy', 'name')
      .lean(),
    Attendance.countDocuments(filter),
  ]);

  return paginated(res, items, { page, limit, total });
});

export const getAttendance = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const attendance = await Attendance.findOne({ _id: req.params.id, tenantId })
    .populate('employee', 'firstName lastName employeeId');
  if (!attendance) return fail(res, 'Attendance not found', 404);
  return ok(res, { attendance });
});

export const markAttendance = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const dateKey = toDateKey(req.body.date);
  const existing = await Attendance.findOne({
    tenantId,
    employee: req.body.employee,
    dateKey,
  });

  if (existing) {
    Object.assign(existing, req.body, { markedBy: req.hrmsUser._id });
    await existing.save();
    return ok(res, { attendance: existing }, 'Attendance updated');
  }

  const attendance = await Attendance.create({
    ...req.body,
    dateKey,
    tenantId,
    markedBy: req.hrmsUser._id,
  });

  return created(res, { attendance }, 'Attendance marked');
});

export const bulkMarkAttendance = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { date, records } = req.body;
  if (!Array.isArray(records)) return fail(res, 'records array required', 400);

  const dateKey = toDateKey(date);
  const ops = records.map((r) => ({
    updateOne: {
      filter: { tenantId, employee: r.employee, dateKey },
      update: {
        $set: {
          ...r,
          date,
          dateKey,
          tenantId,
          markedBy: req.hrmsUser._id,
        },
      },
      upsert: true,
    },
  }));

  const result = await Attendance.bulkWrite(ops);
  return ok(res, {
    matched: result.matchedCount,
    modified: result.modifiedCount,
    upserted: result.upsertedCount,
  }, 'Attendance saved');
});

export const updateAttendance = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const attendance = await Attendance.findOneAndUpdate(
    { _id: req.params.id, tenantId },
    { $set: { ...req.body, markedBy: req.hrmsUser._id } },
    { new: true, runValidators: true }
  );
  if (!attendance) return fail(res, 'Attendance not found', 404);
  return ok(res, { attendance }, 'Attendance updated');
});

export const deleteAttendance = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const result = await Attendance.findOneAndDelete({ _id: req.params.id, tenantId });
  if (!result) return fail(res, 'Attendance not found', 404);
  return ok(res, { id: result._id }, 'Attendance deleted');
});

// Employee-specific monthly view
export const getEmployeeMonth = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const { employeeId, month } = req.params;

  const records = await Attendance.find({
    tenantId,
    employee: employeeId,
    dateKey: { $regex: `^${month}` },
    isActive: true,
  }).sort({ date: 1 }).lean();

  const summary = {
    present: 0, absent: 0, halfDay: 0, leave: 0, holiday: 0, weekend: 0, workFromHome: 0,
    totalWorkHours: 0, totalOvertime: 0,
  };
  records.forEach((r) => {
    if (r.status === 'present') summary.present++;
    else if (r.status === 'absent') summary.absent++;
    else if (r.status === 'half_day') summary.halfDay++;
    else if (r.status === 'leave') summary.leave++;
    else if (r.status === 'holiday') summary.holiday++;
    else if (r.status === 'weekend') summary.weekend++;
    else if (r.status === 'work_from_home') summary.workFromHome++;
    summary.totalWorkHours += r.workHours || 0;
    summary.totalOvertime += r.overtimeHours || 0;
  });

  return ok(res, { records, summary });
});

// ════════════════════════════════════════════════════════════════════
//  ESS — my attendance
// ════════════════════════════════════════════════════════════════════
export const getMyAttendance = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const employeeId = req.hrmsUser?.employeeId;

  if (!employeeId) {
    // HR user with no linked employee — return empty, not an error
    return ok(res, { data: [], pagination: { page: 1, limit: 0, total: 0 } }, 'No linked employee');
  }

  const { page, limit, skip } = getPagination(req.query);
  const filter = { tenantId, employee: employeeId };
  if (req.query.month) filter.month = req.query.month;
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = new Date(req.query.from);
    if (req.query.to)   filter.date.$lte = new Date(req.query.to);
  }

  const [items, total] = await Promise.all([
    Attendance.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Attendance.countDocuments(filter),
  ]);

  return paginated(res, items, { page, limit, total });
});

// ════════════════════════════════════════════════════════════════════
//  ESS — punch in / punch out (self-service)
// ════════════════════════════════════════════════════════════════════

const toHHMM = (d) => {
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
};

export const punchIn = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const employeeId = req.hrmsUser?.employeeId;

  if (!tenantId) return fail(res, 'No active tenant', 400);
  if (!employeeId) return fail(res, 'No linked employee record for this account', 400);

  const now = new Date();
  const dateKey = toDateKey(now);

  let rec = await Attendance.findOne({ tenantId, employee: employeeId, dateKey });

  if (!rec) {
    rec = await Attendance.create({
      tenantId,
      employee: employeeId,
      date: now,
      dateKey,
      status: 'present',
      checkIn: toHHMM(now),
      markedBy: req.hrmsUser._id,
    });
    return created(res, { attendance: rec }, 'Punched in');
  }

  if (rec.checkIn) {
    return ok(res, { attendance: rec }, 'Already punched in');
  }

  rec.checkIn = toHHMM(now);
  rec.status = 'present';
  rec.markedBy = req.hrmsUser._id;
  await rec.save();
  return ok(res, { attendance: rec }, 'Punched in');
});

export const punchOut = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const employeeId = req.hrmsUser?.employeeId;

  if (!tenantId) return fail(res, 'No active tenant', 400);
  if (!employeeId) return fail(res, 'No linked employee record for this account', 400);

  const now = new Date();
  const dateKey = toDateKey(now);

  const rec = await Attendance.findOne({ tenantId, employee: employeeId, dateKey });
  if (!rec || !rec.checkIn) return fail(res, 'Please punch in first', 400);
  if (rec.checkOut) return ok(res, { attendance: rec }, 'Already punched out');

  const [h1, m1] = rec.checkIn.split(':').map(Number);
  const nowHHMM = toHHMM(now);
  const [h2, m2] = nowHHMM.split(':').map(Number);
  const minutes = (h2 * 60 + m2) - (h1 * 60 + m1);
  const hours = Math.max(0, Math.round((minutes / 60) * 100) / 100);

  rec.checkOut = nowHHMM;
  rec.workHours = hours;
  if (rec.status !== 'leave' && rec.status !== 'holiday') {
    rec.status = hours >= 8 ? 'present' : 'half_day';
  }
  await rec.save();
  return ok(res, { attendance: rec }, 'Punched out');
});

export const getMyToday = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const employeeId = req.hrmsUser?.employeeId;

  if (!tenantId || !employeeId) {
    return ok(res, { attendance: null, serverTime: new Date().toISOString() });
  }

  const dateKey = toDateKey(new Date());
  const rec = await Attendance.findOne({ tenantId, employee: employeeId, dateKey }).lean();
  return ok(res, { attendance: rec || null, serverTime: new Date().toISOString() });
});

// ════════════════════════════════════════════════════════════════════
//  Regularisation — employee requests correction, HR approves
// ════════════════════════════════════════════════════════════════════

export const submitCorrection = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const employeeId = req.hrmsUser?.employeeId;
  if (!tenantId) return fail(res, 'No active tenant', 400);
  if (!employeeId) return fail(res, 'No linked employee record for this account', 400);

  const { date, requestedCheckIn, requestedCheckOut, requestedStatus, reason } = req.body || {};
  if (!date) return fail(res, 'date is required', 400);
  if (!reason || !reason.trim()) return fail(res, 'reason is required', 400);
  if (!requestedCheckIn && !requestedCheckOut && !requestedStatus) {
    return fail(res, 'At least one of requestedCheckIn, requestedCheckOut, or requestedStatus is required', 400);
  }

  const d = new Date(date);
  if (isNaN(d)) return fail(res, 'Invalid date', 400);
  const dateKey = toDateKey(d);

  const request = await RegularisationRequest.create({
    tenantId,
    employee: employeeId,
    date: d,
    dateKey,
    requestedCheckIn:  requestedCheckIn  || '',
    requestedCheckOut: requestedCheckOut || '',
    requestedStatus:   requestedStatus   || '',
    reason: reason.trim(),
    status: 'pending',
  });

  return created(res, { request }, 'Correction request submitted');
});

export const listMyCorrections = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  const employeeId = req.hrmsUser?.employeeId;
  if (!employeeId) {
    return ok(res, { data: [], pagination: { page: 1, limit: 0, total: 0 } });
  }

  const { page, limit, skip } = getPagination(req.query);
  const filter = { tenantId, employee: employeeId, isActive: true };
  if (req.query.status) filter.status = req.query.status;

  const [items, total] = await Promise.all([
    RegularisationRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    RegularisationRequest.countDocuments(filter),
  ]);

  return paginated(res, items, { page, limit, total });
});

export const listCorrections = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const { page, limit, skip } = getPagination(req.query);
  const filter = { tenantId, isActive: true };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.employee) filter.employee = req.query.employee;

  const [items, total] = await Promise.all([
    RegularisationRequest.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('employee', 'firstName lastName employeeId email')
      .populate('reviewedBy', 'name email')
      .lean(),
    RegularisationRequest.countDocuments(filter),
  ]);

  return paginated(res, items, { page, limit, total });
});

export const approveCorrection = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const request = await RegularisationRequest.findOne({
    _id: req.params.id,
    tenantId,
    isActive: true,
  });
  if (!request) return fail(res, 'Correction request not found', 404);
  if (request.status !== 'pending') {
    return fail(res, `Request already ${request.status}`, 400);
  }

  let att = await Attendance.findOne({
    tenantId,
    employee: request.employee,
    dateKey: request.dateKey,
  });

  if (!att) {
    att = new Attendance({
      tenantId,
      employee: request.employee,
      date: request.date,
      dateKey: request.dateKey,
      status: 'present',
    });
  }

  if (request.requestedCheckIn)  att.checkIn  = request.requestedCheckIn;
  if (request.requestedCheckOut) att.checkOut = request.requestedCheckOut;
  if (request.requestedStatus)   att.status   = request.requestedStatus;

  if (att.checkIn && att.checkOut) {
    const [h1, m1] = att.checkIn.split(':').map(Number);
    const [h2, m2] = att.checkOut.split(':').map(Number);
    const minutes = (h2 * 60 + m2) - (h1 * 60 + m1);
    att.workHours = Math.max(0, Math.round((minutes / 60) * 100) / 100);
    if (att.workHours >= 8) att.status = 'present';
    else if (att.workHours > 0 && !request.requestedStatus) att.status = 'half_day';
  }

  att.markedBy = req.hrmsUser._id;
  await att.save();

  request.status = 'approved';
  request.reviewedBy = req.hrmsUser._id;
  request.reviewedAt = new Date();
  request.attendanceId = att._id;
  await request.save();

  return ok(res, { request, attendance: att }, 'Correction approved');
});

export const rejectCorrection = asyncHandler(async (req, res) => {
  const tenantId = getTenantId(req);
  const Attendance = await resolveModel(tenantId, 'Attendance', BaseAttendance);
  const Employee = await resolveModel(tenantId, 'Employee', BaseEmployee);
  if (!tenantId) return fail(res, 'No active tenant', 400);

  const request = await RegularisationRequest.findOne({
    _id: req.params.id,
    tenantId,
    isActive: true,
  });
  if (!request) return fail(res, 'Correction request not found', 404);
  if (request.status !== 'pending') {
    return fail(res, `Request already ${request.status}`, 400);
  }

  request.status = 'rejected';
  request.reviewedBy = req.hrmsUser._id;
  request.reviewedAt = new Date();
  request.reviewNote = req.body?.reviewNote || '';
  await request.save();

  return ok(res, { request }, 'Correction rejected');
});
