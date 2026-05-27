const bcrypt = require('bcryptjs');
const authDB = require('../db/authQueries');

const login = async (email, password) => {
  if (!email || !password) {
    const err = new Error('Email and password are required');
    err.status = 400;
    throw err;
  }

  // Try by email first, then by username
  let user = await authDB.findByEmail(email.trim().toLowerCase());
  if (!user) {
    user = await authDB.findByUsername(email.trim());
  }

  if (!user) {
    const err = new Error('User not found');
    err.status = 401;
    throw err;
  }

  // Support both bcrypt hashed and plain-text passwords
  let isMatch = false;
  if (user.password_hash.startsWith('$2b$') || user.password_hash.startsWith('$2a$')) {
    isMatch = await bcrypt.compare(password, user.password_hash);
  } else {
    isMatch = user.password_hash === password;
  }

  if (!isMatch) {
    const err = new Error('Invalid password');
    err.status = 401;
    throw err;
  }

  // Resolve manager name
  let managerName = 'Not Assigned';
  if (user.reporting_to) {
    managerName = user.reporting_to;
  } else if (user.department) {
    const manager = await authDB.findManagerByDepartment(user.department);
    if (manager) managerName = manager.username;
  }

  return {
    message: 'Login successful',
    user: {
      user_id:         user.user_id,
      username:        user.username,
      email:           user.email,
      role:            user.role,
      department:      user.department,
      reporting_to:    user.reporting_to,
      manager_name:    managerName,
      employment_type: user.employment_type || 'confirmed',
    },
  };
};

module.exports = { login };
