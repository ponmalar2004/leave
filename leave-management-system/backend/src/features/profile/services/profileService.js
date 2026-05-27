const bcrypt    = require('bcryptjs');
const profileDB = require('../db/profileQueries');

const getProfile = async (user_id) => {
  return profileDB.findProfile(user_id);
};

const updateProfile = async (user_id, { full_name, photo_url }) => {
  if (!full_name && !photo_url) {
    const err = new Error('Nothing to update');
    err.status = 400;
    throw err;
  }
  return profileDB.upsertProfile(user_id, { full_name, photo_url });
};

const updatePassword = async (user_id, { current_password, new_password, confirm_password }) => {
  if (!current_password || !new_password || !confirm_password) {
    const err = new Error('All password fields are required');
    err.status = 400;
    throw err;
  }

  if (new_password !== confirm_password) {
    const err = new Error('New password and confirm password do not match');
    err.status = 400;
    throw err;
  }

  if (new_password.length < 6) {
    const err = new Error('New password must be at least 6 characters');
    err.status = 400;
    throw err;
  }

  // Fetch current password hash from users table
  const user = await profileDB.findUserById(user_id);
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  // Verify current password (supports both bcrypt and plain)
  let isMatch = false;
  if (user.password_hash.startsWith('$2b$') || user.password_hash.startsWith('$2a$')) {
    isMatch = await bcrypt.compare(current_password, user.password_hash);
  } else {
    isMatch = user.password_hash === current_password;
  }

  if (!isMatch) {
    const err = new Error('Current password is incorrect');
    err.status = 401;
    throw err;
  }

  // Hash new password
  const hashed = await bcrypt.hash(new_password, 10);
  await profileDB.updatePasswordHash(user_id, hashed);
};

module.exports = { getProfile, updateProfile, updatePassword };
