const pool = require('../../../config/db');
 
// Direct SQL — no stored procedure (avoids ambiguous column issue)
const findProfile = async (user_id) => {
  const { rows } = await pool.query(
    'SELECT * FROM user_profiles WHERE user_id = $1',
    [user_id]
  );
  return rows[0] || null;
};
 
const upsertProfile = async (user_id, { full_name, photo_url }) => {
  const { rows } = await pool.query(
    `INSERT INTO user_profiles (user_id, full_name, photo_url, updated_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (user_id) DO UPDATE
       SET full_name  = COALESCE($2, user_profiles.full_name),
           photo_url  = COALESCE($3, user_profiles.photo_url),
           updated_at = NOW()
     RETURNING *`,
    [user_id, full_name || null, photo_url || null]
  );
  return rows[0];
};
 
const findUserById = async (user_id) => {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE user_id = $1',
    [user_id]
  );
  return rows[0] || null;
};
 
const updatePasswordHash = async (user_id, hashed) => {
  await pool.query(
    'UPDATE users SET password_hash = $1 WHERE user_id = $2',
    [hashed, user_id]
  );
};
 
module.exports = { findProfile, upsertProfile, findUserById, updatePasswordHash };
