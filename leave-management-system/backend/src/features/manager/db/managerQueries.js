const pool = require('../../../config/db');

const findAllManagers = async () => {
  const { rows } = await pool.query('SELECT * FROM sp_get_all_managers()');
  return rows;
};

module.exports = { findAllManagers };
