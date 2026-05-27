const pool = require('../../../config/db');

const findByEmail = async (email) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_get_user_by_email($1)',
    [email]
  );
  return rows[0] || null;
};

const findByUsername = async (username) => {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE LOWER(username) = LOWER($1)',
    [username]
  );
  return rows[0] || null;
};

const findManagerByDepartment = async (department) => {
  const { rows } = await pool.query(
    'SELECT * FROM sp_get_manager_by_department($1)',
    [department]
  );
  return rows[0] || null;
};

module.exports = { findByEmail, findByUsername, findManagerByDepartment };
