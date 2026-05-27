const pool = require('../../../config/db');

const findAllRequests = async (managerUsername) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_get_all_leave_requests($1)',
    [managerUsername || null]
  );
  return rows;
};

const findLeavesByEmployee = async (employee_id) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_get_leaves_by_employee($1)',
    [employee_id]
  );
  return rows;
};

const findById = async (request_id) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_get_leave_by_id($1)',
    [request_id]
  );
  return rows[0] || null;
};

const checkOverlap = async (employee_id, from_date, to_date) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_check_leave_overlap($1, $2, $3)',
    [employee_id, from_date, to_date]
  );
  return rows[0]?.has_overlap || false;
};

const checkOverlapExcluding = async (employee_id, request_id, from_date, to_date) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_check_leave_overlap_excluding($1, $2, $3, $4)',
    [employee_id, request_id, from_date, to_date]
  );
  return rows[0]?.has_overlap || false;
};

const insert = async ({ leave_type_id, employee_id, reviewed_by, from_date, to_date, total_days, reason }) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_create_leave_request($1, $2, $3, $4, $5, $6, $7)',
    [leave_type_id, employee_id, reviewed_by, from_date, to_date, total_days, reason]
  );
  return rows[0];
};

const updateDetails = async (request_id, { leave_type_id, from_date, to_date, total_days, reason }) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_update_leave_request($1, $2, $3, $4, $5, $6)',
    [request_id, leave_type_id, from_date, to_date, total_days, reason]
  );
  return rows[0];
};

const updateStatus = async (request_id, { status, manager_comment }) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_update_leave_status($1, $2, $3)',
    [request_id, status, manager_comment]
  );
  return rows[0];
};

const findNotificationsByEmployee = async (employee_id) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_get_notifications_by_employee($1)',
    [employee_id]
  );
  return rows;
};

const findReviewedLeaves = async (employee_id) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_get_reviewed_leaves($1)',
    [employee_id]
  );
  return rows;
};

module.exports = {
  findAllRequests, findLeavesByEmployee, findById,
  checkOverlap, checkOverlapExcluding,
  insert, updateDetails, updateStatus,
  findNotificationsByEmployee, findReviewedLeaves,
};
