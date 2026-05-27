const pool = require('../../../config/db');

const findAll = async () => {
  const { rows } = await pool.query('SELECT * FROM sp_get_all_users()');
  return rows;
};

const findById = async (id) => {
  const { rows } = await pool.query('SELECT * FROM sp_get_user_by_id($1)', [id]);
  return rows[0] || null;
};

const findByUsername = async (username) => {
  const { rows } = await pool.query('SELECT * FROM sp_get_user_by_username($1)', [username]);
  return rows[0] || null;
};

const findByEmailOrUsername = async (email, username) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_check_user_exists($1, $2)',
    [email, username]
  );
  return rows[0] || null;
};

const insert = async ({ username, email, password_hash, role, department, reporting_to }) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_create_user($1, $2, $3, $4, $5, $6)',
    [username, email, password_hash, role, department, reporting_to]
  );
  return rows[0];
};

const update = async (id, { username, email, role, department, reporting_to }) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_update_user($1, $2, $3, $4, $5, $6)',
    [id, username, email, role, department, reporting_to]
  );
  return rows[0];
};

const remove = async (id) => {
  await pool.query('CALL sp_delete_user($1)', [id]);
};

module.exports = { findAll, findById, findByUsername, findByEmailOrUsername, insert, update, remove };
