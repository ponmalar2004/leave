const leaveDB      = require('../db/leaveQueries');
const userDB       = require('../../user/db/userQueries');
const { sendMail } = require('../../../config/mail');

// ── GET ALL REQUESTS ──────────────────────────────────────────────────────────
const getAllRequests = (managerUsername) =>
  leaveDB.findAllRequests(managerUsername);

// ── GET ALL LEAVES FOR ONE EMPLOYEE ──────────────────────────────────────────
const getUserLeaves = async (employee_id) => {
  const leavesResult = await leaveDB.findLeavesByEmployee(employee_id);
  const employeeRow  = await userDB.findById(employee_id);
  const isProbation  = employeeRow?.employment_type === 'probation';

  const clTotal = isProbation ? 3  : 6;
  const plTotal = isProbation ? 0  : 15;
  const slTotal = isProbation ? 3  : 6;

  let clUsed = 0, clPending = 0;
  let plUsed = 0, plPending = 0;
  let slUsed = 0, slPending = 0;

  leavesResult.forEach((leave) => {
    const t      = String(leave.type_name).toLowerCase().trim();
    const status = String(leave.status).toLowerCase().trim();
    const isCL   = leave.leave_type_id === 1 || t === 'cl' || t.includes('casual');
    const isPL   = leave.leave_type_id === 2 || t === 'pl' || t.includes('priv');
    const isSL   = leave.leave_type_id === 3 || t === 'sl' || t.includes('sick');

    if (status === 'approved' || status === 'accepted') {
      if (isCL) clUsed += leave.total_days;
      if (isPL) plUsed += leave.total_days;
      if (isSL) slUsed += leave.total_days;
    } else if (status === 'pending') {
      if (isCL) clPending += leave.total_days;
      if (isPL) plPending += leave.total_days;
      if (isSL) slPending += leave.total_days;
    }
  });

  const clAvailable    = Math.max(0, clTotal - clUsed - clPending);
  const plAvailable    = Math.max(0, plTotal - plUsed - plPending);
  const slAvailable    = Math.max(0, slTotal - slUsed - slPending);
  const totalAllocated = clTotal + plTotal + slTotal;
  const used           = clUsed + plUsed + slUsed;
  const availableLeft  = clAvailable + plAvailable + slAvailable;

  const dbNotifs     = await leaveDB.findNotificationsByEmployee(employee_id);
  const reviewedRows = await leaveDB.findReviewedLeaves(employee_id);

  const derived = reviewedRows.map((row) => {
    const name = row.type_name === 'cl' ? 'CL' : row.type_name === 'pl' ? 'PL' : row.type_name === 'sl' ? 'SL' : row.description || row.type_name;
    return {
      id:              row.request_id,
      message:         `Your ${name} request has been ${row.status}.`,
      manager_comment: row.manager_comment || null,
      time:            row.reviewed_at || new Date(),
    };
  });

  const mapped = dbNotifs.map((row) => ({
    id:              row.id,
    message:         row.message,
    manager_comment: row.manager_comment || null,
    time:            row.time,
  }));

  const notifications = [...mapped, ...derived].sort(
    (a, b) => new Date(b.time) - new Date(a.time)
  );

  return {
    leaveHistory: leavesResult.map((row) => ({
      id:        row.request_id,
      type:      row.type_name === 'cl' ? 'Casual Leave' : row.type_name === 'pl' ? 'Privilege Leave' : row.description || row.type_name,
      start:     new Date(row.from_date).toISOString().split('T')[0],
      end:       new Date(row.to_date).toISOString().split('T')[0],
      status:    row.status,
      appliedOn: new Date(row.applied_at).toISOString().split('T')[0],
      days:      row.total_days,
    })),
    leaveBalances: [
      { label: 'Total Leaves', count: totalAllocated, total: totalAllocated, color: 'var(--status-pending)' },
      { label: 'Available',    count: availableLeft,  total: totalAllocated, color: 'var(--primary)' },
      { label: 'Used',         count: used,           total: totalAllocated, color: 'var(--text-muted)' },
    ],
    clStats: { total: clTotal, used: clUsed, pending: clPending, available: clAvailable },
    plStats: { total: plTotal, used: plUsed, pending: plPending, available: plAvailable },
    slStats: { total: slTotal, used: slUsed, pending: slPending, available: slAvailable },
    notifications,
  };
};

// ── GET ONE LEAVE REQUEST ────────────────────────────────────────────────────
const getLeaveById = (request_id) => leaveDB.findById(request_id);

// ── APPLY FOR LEAVE (triggers email to manager) ──────────────────────────────
const applyLeave = async ({
  leave_type_id, employee_id, reviewed_by,
  from_date, to_date, total_days, reason,
  certificate, certificateName,
}) => {
  if (total_days > 3) {
    const err = new Error('Maximum leave duration is 3 days per request.');
    err.status = 400;
    throw err;
  }

  const overlap = await leaveDB.checkOverlap(employee_id, from_date, to_date);
  if (overlap) {
    const err = new Error('You have already requested leave for one or more of the selected dates.');
    err.status = 400;
    throw err;
  }

  const newLeave = await leaveDB.insert({
    leave_type_id, employee_id, reviewed_by,
    from_date, to_date, total_days, reason,
  });

  // ── EMAIL: Employee confirmation ──
  const employee = await userDB.findById(employee_id);
  if (employee) {
    sendMail(
      employee.email,
      'Leave Request Submitted – Avanteec System',
      `Hello ${employee.username},\n\nYour leave request has been submitted successfully.\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `Start Date : ${from_date}\n` +
      `End Date   : ${to_date}\n` +
      `Total Days : ${total_days}\n` +
      `Reason     : ${reason || 'Not specified'}\n` +
      `Status     : PENDING\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `Your manager will review and respond shortly.\n\nRegards,\nAvanteec System`
    );

    // ── EMAIL: Manager notification ──
    let managerEmail = process.env.EMAIL_USER;
    let managerName  = 'Manager';
    if (employee.reporting_to) {
      const mgr = await userDB.findByUsername(employee.reporting_to);
      if (mgr?.email) { managerEmail = mgr.email; managerName = mgr.username; }
    }

    const attachments = (certificate && certificateName)
      ? [{ filename: certificateName, path: certificate }]
      : [];

    sendMail(
      managerEmail,
      `New Leave Request from ${employee.username} – Action Required`,
      `Hello ${managerName},\n\nA new leave request has been submitted and requires your review.\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `Employee   : ${employee.username}\n` +
      `Email      : ${employee.email}\n` +
      `Department : ${employee.department || 'N/A'}\n` +
      `Start Date : ${from_date}\n` +
      `End Date   : ${to_date}\n` +
      `Total Days : ${total_days}\n` +
      `Reason     : ${reason || 'Not specified'}\n` +
      `Status     : PENDING\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `Please log in to the Leave Management System to approve or reject this request.\n\nRegards,\nAvanteec System`,
      null,
      attachments
    );
  }

  return newLeave;
};

// ── EDIT A PENDING LEAVE REQUEST ─────────────────────────────────────────────
const updateLeave = async (request_id, {
  leave_type_id, from_date, to_date, total_days, reason,
  certificate, certificateName,
}) => {
  const existing = await leaveDB.findById(request_id);
  if (!existing) {
    const err = new Error('Leave request not found');
    err.status = 404;
    throw err;
  }
  if (String(existing.status).toLowerCase().trim() !== 'pending') {
    const err = new Error('Only pending leave requests can be edited.');
    err.status = 400;
    throw err;
  }

  const overlap = await leaveDB.checkOverlapExcluding(existing.employee_id, request_id, from_date, to_date);
  if (overlap) {
    const err = new Error('You have already requested leave for one or more of the selected dates.');
    err.status = 400;
    throw err;
  }

  const updated = await leaveDB.updateDetails(request_id, { leave_type_id, from_date, to_date, total_days, reason });

  const employee = await userDB.findById(existing.employee_id);
  if (employee) {
    let managerEmail = process.env.EMAIL_USER;
    let managerName  = 'Manager';
    if (employee.reporting_to) {
      const mgr = await userDB.findByUsername(employee.reporting_to);
      if (mgr?.email) { managerEmail = mgr.email; managerName = mgr.username; }
    }
    const attachments = (certificate && certificateName)
      ? [{ filename: certificateName, path: certificate }]
      : [];
    sendMail(
      managerEmail,
      `Leave Request Updated by ${employee.username}`,
      `Hello ${managerName},\n\n${employee.username} has updated their leave request.\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `Start Date : ${from_date}\n` +
      `End Date   : ${to_date}\n` +
      `Total Days : ${total_days}\n` +
      `Reason     : ${reason || 'Not specified'}\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nRegards,\nAvanteec System`,
      null, attachments
    );
  }

  return updated;
};

// ── APPROVE / REJECT LEAVE (triggers email to employee) ──────────────────────
const updateLeaveStatus = async (request_id, { status, manager_comment }) => {
  const updated = await leaveDB.updateStatus(request_id, { status, manager_comment });

  // ── EMAIL: Notify employee of decision ──
  if (updated) {
    const employee = await userDB.findById(updated.employee_id);
    if (employee?.email) {
      const isApproved = String(status).toLowerCase() === 'approved';
      const emoji      = isApproved ? '✅' : '❌';
      const statusText = isApproved ? 'APPROVED' : 'REJECTED';

      sendMail(
        employee.email,
        `Your Leave Request Has Been ${statusText} – Avanteec System`,
        `Hello ${employee.username},\n\n` +
        `${emoji} Your leave request has been ${statusText} by your manager.\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `Start Date      : ${new Date(updated.from_date).toISOString().split('T')[0]}\n` +
        `End Date        : ${new Date(updated.to_date).toISOString().split('T')[0]}\n` +
        `Total Days      : ${updated.total_days}\n` +
        `Status          : ${statusText}\n` +
        `Manager Comment : ${manager_comment || 'No comment provided'}\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `${isApproved
          ? 'Enjoy your leave! Please ensure your tasks are handed over before you leave.'
          : 'If you have any questions, please speak with your reporting manager.'
        }\n\nRegards,\nAvanteec System`
      );
    }
  }

  return updated;
};

module.exports = {
  getAllRequests, getUserLeaves, getLeaveById,
  applyLeave, updateLeave, updateLeaveStatus,
};
